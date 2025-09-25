import React from "react";

const SearchResultsSkeletonCard = () => {
  return (
    <div className="cursor-pointer group">
      {/* Image Skeleton - Clean and simple */}
      <div className="relative w-full aspect-square overflow-hidden rounded-xl bg-gray-200 mb-2 animate-shimmer">
      </div>
      
      {/* Content Skeleton */}
      <div className="flex flex-col gap-1">
        <div className="flex items-start justify-between">
          <div className="flex-1 pr-2">
            {/* Title skeleton */}
            <div className="w-4/5 h-4 bg-gray-200 rounded animate-shimmer mb-1"></div>
            {/* Location skeleton */}
            <div className="w-3/5 h-3 bg-gray-200 rounded animate-shimmer mb-1"></div>
            {/* Type skeleton */}
            <div className="w-2/5 h-3 bg-gray-200 rounded animate-shimmer"></div>
          </div>
          {/* Rating skeleton */}
          <div className="flex items-center space-x-1">
            <div className="w-12 h-3 bg-gray-200 rounded animate-shimmer"></div>
          </div>
        </div>
        {/* Price skeleton */}
        <div className="mt-1">
          <div className="w-16 h-4 bg-gray-200 rounded animate-shimmer"></div>
        </div>
      </div>
    </div>
  );
};

const SearchResultsSkeleton = () => {
  return (
    <div className="w-full max-w-[1400px] p-6">
      {/* Header info skeleton */}
      <div className="flex items-center justify-between mb-6">
        <div className="w-24 h-4 bg-gray-200 rounded animate-shimmer"></div>
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 bg-gray-200 rounded animate-shimmer"></div>
          <div className="w-32 h-4 bg-gray-200 rounded animate-shimmer"></div>
        </div>
      </div>

      {/* Grid skeleton */}
      <div className="grid grid-cols-3 gap-4">
        {Array.from({ length: 9 }).map((_, index) => (
          <SearchResultsSkeletonCard key={index} />
        ))}
      </div>
    </div>
  );
};

export default SearchResultsSkeleton;
