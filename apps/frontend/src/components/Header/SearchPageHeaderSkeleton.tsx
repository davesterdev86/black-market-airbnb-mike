import React from "react";
import { Search } from "lucide-react";

// Skeleton for the minimized search form content
const MinimizedSearchFormSkeleton = () => {
  return (
    <div className="flex items-center justify-center">
      <div className="flex items-center bg-white border border-gray-300 rounded-full shadow-sm">
        {/* Where */}
        <div className="flex items-center px-6 py-3">
          <div className="w-16 h-3 bg-gray-200 rounded animate-shimmer"></div>
        </div>

        <div className="w-px h-8 bg-gray-300"></div>

        {/* When */}
        <div className="flex items-center px-6 py-3">
          <div className="w-14 h-3 bg-gray-200 rounded animate-shimmer"></div>
        </div>

        <div className="w-px h-8 bg-gray-300"></div>

        {/* Who */}
        <div className="flex items-center px-6 py-3">
          <div className="w-20 h-3 bg-gray-200 rounded animate-shimmer"></div>
        </div>

        {/* Search Button - Keep functional */}
        <div className="pl-2 pr-2">
          <button className="flex items-center justify-center w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors duration-200">
            <Search className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Skeleton for the filter modal button
const FilterModalSkeleton = () => {
  return (
    <div className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-full">
      <div className="w-4 h-4 bg-gray-200 rounded animate-shimmer"></div>
      <div className="w-12 h-3 bg-gray-200 rounded animate-shimmer"></div>
    </div>
  );
};

// Combined skeleton for search page header elements
const SearchPageHeaderSkeleton = () => {
  return (
    <div className="flex items-center justify-center h-20 space-x-4">
      <MinimizedSearchFormSkeleton />
      <FilterModalSkeleton />
    </div>
  );
};

export default SearchPageHeaderSkeleton;
export { MinimizedSearchFormSkeleton, FilterModalSkeleton };
