import React from "react";
import HeaderSkeleton from "../Header/HeaderSkeleton";

const LandingPageSkeleton = () => {
  return (
    <div className="w-full min-h-screen bg-white">
      {/* Header Skeleton */}
      <HeaderSkeleton />
      
      {/* Content Grid Skeleton */}
      <div className="w-full flex justify-center items-center mt-[7rem] 2xl:mt-[14rem] 1sm:mt-[13rem] pb-6">
        <div className="w-full 1xl:px-20 px-10">
          <ContentGridSkeleton />
        </div>
      </div>
    </div>
  );
};



const ContentGridSkeleton = () => {
  return (
    <div className="w-full max-w-7xl mx-auto px-6">
      {/* Section Title */}
      <div className="mb-6">
        <div className="w-48 h-6 animate-shimmer bg-gray-200 rounded"></div>
      </div>

      {/* First Row - 6 cards */}
      <div className="grid grid-cols-6 gap-6 mb-12">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <div className="w-full aspect-square animate-shimmer bg-gray-200 rounded-xl"></div>
            <div className="space-y-2">
              <div className="w-full h-4 animate-shimmer bg-gray-200 rounded"></div>
              <div className="w-3/4 h-3 animate-shimmer bg-gray-200 rounded"></div>
              <div className="w-1/2 h-3 animate-shimmer bg-gray-200 rounded"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Second Section Title */}
      <div className="mb-6">
        <div className="w-40 h-6 animate-shimmer bg-gray-200 rounded"></div>
      </div>

      {/* Second Row - 6 cards */}
      <div className="grid grid-cols-6 gap-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <div className="w-full aspect-square animate-shimmer bg-gray-200 rounded-xl"></div>
            <div className="space-y-2">
              <div className="w-full h-4 animate-shimmer bg-gray-200 rounded"></div>
              <div className="w-3/4 h-3 animate-shimmer bg-gray-200 rounded"></div>
              <div className="w-1/2 h-3 animate-shimmer bg-gray-200 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Individual skeleton components for reuse
export const SkeletonCard = () => {
  return (
    <div className="space-y-3">
      <div className="w-full aspect-square animate-shimmer bg-gray-200 rounded-lg"></div>
      <div className="space-y-2">
        <div className="w-3/4 h-4 animate-shimmer bg-gray-200 rounded"></div>
        <div className="w-1/2 h-3 animate-shimmer bg-gray-200 rounded"></div>
        <div className="w-2/3 h-3 animate-shimmer bg-gray-200 rounded"></div>
      </div>
    </div>
  );
};

export const SkeletonSearchBar = () => {
  return (
    <div className="w-full h-12 animate-shimmer bg-gray-200 rounded-full flex items-center px-4">
      <div className="flex items-center space-x-4 w-full">
        <div className="w-20 h-4 animate-shimmer bg-gray-300 rounded"></div>
        <div className="w-px h-6 bg-gray-300"></div>
        <div className="w-16 h-4 animate-shimmer bg-gray-300 rounded"></div>
        <div className="w-px h-6 bg-gray-300"></div>
        <div className="w-24 h-4 animate-shimmer bg-gray-300 rounded"></div>
        <div className="w-px h-6 bg-gray-300"></div>
        <div className="w-20 h-4 animate-shimmer bg-gray-300 rounded"></div>
      </div>
      <div className="ml-auto w-8 h-8 animate-shimmer bg-gray-300 rounded-full flex items-center justify-center">
        <div className="w-4 h-4 animate-shimmer bg-gray-400 rounded"></div>
      </div>
    </div>
  );
};

export default LandingPageSkeleton;
