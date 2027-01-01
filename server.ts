import { execFileSync } from 'child_process';
import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = Number(process.env.DEFAULT_APP_PORT || process.env.PORT || 3000);
const verifiedPayments = new Set<string>();
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

async function startServer() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  const app = express();
  app.use(express.json({ limit: '8mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Image upload endpoint (validates JPG/PNG/WEBP <= 5MB and returns short URL for Firestore)
  app.post('/api/uploads', (req, res) => {
    const { dataUrl } = req.body as { dataUrl?: string };
    if (!dataUrl || typeof dataUrl !== 'string') {
      res.status(400).json({ message: 'Missing image payload.' });
      return;
    }

    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ message: 'Only PNG, JPG, and WEBP image data URLs are supported.' });
      return;
    }

    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength > 5 * 1024 * 1024) {
      res.status(413).json({ message: 'Image exceeds 5 MB limit.' });
      return;
    }

    const filename = `artv_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
    res.json({ url: `/uploads/${filename}` });
  });

  // Downloadable ArtVerse brand logo endpoint
  app.get('/api/brand/logo/download', (_req, res) => {
    const logoPath = path.resolve(
      process.cwd(),
      'src',
      'assets',
      'images',
      'artverse_brand_logo_1796542394930.jpg'
    );
    if (!fs.existsSync(logoPath)) {
      res.status(404).json({ message: 'Brand logo asset not found.' });
      return;
    }
    res.download(logoPath, 'artverse-logo.jpg');
  });

  // Dev-only clean project ZIP export (strictly excludes secrets, node_modules, dist, uploads)
  if (process.env.NODE_ENV !== 'production') {
    app.get('/api/export/project-zip', (_req, res) => {
      const zipPath = path.join(os.tmpdir(), 'artverse-project.zip');
      const pyScript = [
        'import os, sys, zipfile',
        'root = sys.argv[1]',
        'out_zip = sys.argv[2]',
        'skip_dirs = {"node_modules", "dist", "build", ".git", "coverage", ".dart_tool", ".gradle"}',
        'skip_rel_prefixes = ("public/uploads", "public/assets/aistudio")',
        'skip_files = {".DS_Store", "DRAFT_firestore.rules", "local.properties"}',
        'with zipfile.ZipFile(out_zip, "w", zipfile.ZIP_DEFLATED) as zf:',
        '    for dirpath, dirnames, filenames in os.walk(root):',
        '        rel_dir = os.path.relpath(dirpath, root).replace("\\\\", "/")',
        '        if rel_dir == ".": rel_dir = ""',
        '        dirnames[:] = [',
        '            d for d in dirnames',
        '            if d not in skip_dirs',
        '            and not any((f"{rel_dir}/{d}".lstrip("/")).startswith(p) for p in skip_rel_prefixes)',
        '        ]',
        '        for fname in filenames:',
        '            if fname in skip_files: continue',
        '            if fname.startswith(".env") and fname != ".env.example": continue',
        '            if fname.startswith("service-account") or fname.startswith("firebase-adminsdk"): continue',
        '            if fname.endswith((".jks", ".keystore", ".log")): continue',
        '            full = os.path.join(dirpath, fname)',
        '            arc = f"{rel_dir}/{fname}".lstrip("/")',
        '            zf.write(full, arc)',
      ].join('\n');

      try {
        if (fs.existsSync(zipPath)) {
          fs.unlinkSync(zipPath);
        }
        execFileSync('python3', ['-c', pyScript, process.cwd(), zipPath], { stdio: 'ignore' });
        res.download(zipPath, 'artverse-project.zip');
      } catch {
        res.status(500).json({ message: 'Failed to create project archive.' });
      }
    });
  }

  // Health & service readiness endpoint (never exposes secrets)
  app.get('/api/health', (_req, res) => {
    const razorpayConfigured = Boolean(
      process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    );
    res.json({
      status: 'ok',
      service: 'artverse-api',
      razorpayConfigured,
      mode: process.env.RAZORPAY_KEY_ID?.startsWith('rzp_live_') ? 'live' : 'test',
    });
  });

  // Create Razorpay Order (server-side only)
  app.post('/api/payments/create-order', async (req, res) => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      res.status(503).json({
        configured: false,
        message:
          'Razorpay Test Mode keys (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured on the server yet.',
      });
      return;
    }

    const { quotationId, amountInr } = req.body as {
      quotationId?: string;
      amountInr?: number;
    };

    if (!quotationId || typeof amountInr !== 'number' || amountInr < 1) {
      res.status(400).json({
        configured: true,
        message: 'Invalid quotationId or amountInr.',
      });
      return;
    }

    const amountPaise = Math.round(amountInr * 100);
    const authToken = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

    try {
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: `artverse_${quotationId}`.slice(0, 40),
          notes: { quotationId },
        }),
      });

      const rzpJson = (await rzpRes.json()) as {
        id?: string;
        error?: { description?: string };
      };

      if (!rzpRes.ok || !rzpJson.id) {
        res.status(502).json({
          configured: true,
          message: rzpJson.error?.description || 'Failed to create Razorpay order.',
        });
        return;
      }

      res.json({
        configured: true,
        keyId,
        razorpayOrderId: rzpJson.id,
        amountPaise,
        currency: 'INR',
      });
    } catch {
      res.status(500).json({
        configured: true,
        message: 'Network error communicating with Razorpay API.',
      });
    }
  });

  // Verify Razorpay HMAC-SHA256 payment signature
  app.post('/api/payments/verify', (req, res) => {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      res.status(503).json({
        verified: false,
        message: 'Server payment secret is not configured.',
      });
      return;
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      res.status(400).json({
        verified: false,
        message: 'Missing Razorpay verification fields.',
      });
      return;
    }

    if (verifiedPayments.has(razorpay_payment_id)) {
      res.status(409).json({
        verified: false,
        message: 'Duplicate payment verification rejected.',
      });
      return;
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const isValid =
      expectedSignature.length === razorpay_signature.length &&
      crypto.timingSafeEqual(
        Buffer.from(expectedSignature, 'utf8'),
        Buffer.from(razorpay_signature, 'utf8')
      );

    if (!isValid) {
      res.status(400).json({
        verified: false,
        message: 'Payment signature mismatch.',
      });
      return;
    }

    verifiedPayments.add(razorpay_payment_id);
    res.json({
      verified: true,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });
  });

  // Dev Vite middleware or Production static build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    // HMR is disabled in AI Studio; serve a clean /@vite/client shim so CSS
    // style injection works without attempting blocked WebSocket connections.
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay {}
`);
    });

    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ArtVerse server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
