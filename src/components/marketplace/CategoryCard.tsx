import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Category } from '../../types/artverse';

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      to={`/explore?category=${category.id}`}
      className="group rounded-xl bg-[#1A1A24] border border-[#2A2A35] p-5 flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#FF4FA3]/50"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#F78CCB] font-medium">{category.accentLabel}</span>
          <ArrowUpRight className="h-4 w-4 text-[#71717A] group-hover:text-[#FF4FA3] transition-colors" />
        </div>
        <h3 className="text-lg font-semibold text-white group-hover:text-[#FF75B8] transition-colors">
          {category.name}
        </h3>
        <p className="text-sm text-[#A1A1AA] leading-relaxed line-clamp-2">
          {category.description}
        </p>
      </div>

      <div className="pt-3 border-t border-[#2A2A35] flex items-center justify-between text-xs text-[#A1A1AA] tabular-nums">
        <span>{category.artworkCount} curated works</span>
        <span className="font-mono text-white">
          From ₹{category.startingBudget.toLocaleString('en-IN')}
        </span>
      </div>
    </Link>
  );
}
