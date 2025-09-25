// @ts-nocheck
import React from "react";
import { useDispatch } from "react-redux";
import {
  setActiveInput,
  setDestinationInputVal,
  setMinimizeFormBtn,
  setOpenName,
  setRegion,
} from "../../../../redux/mainFormSlice";

// Explicit icon mapping per destination (links provided by product spec)
const LIST_ITEMS = [
  {
    title: "Nearby",
    subtitle: "Find what's around you",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-2/original/ea5e5ee3-e9d8-48a1-b7e9-1003bf6fe850.png",
  },
  {
    title: "Myrtle Beach, SC",
    subtitle: "Popular beach destination",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-1/original/b1cc1163-4fe3-4d40-898b-18c0c455f2b3.png",
  },
  {
    title: "Virginia Beach, VA",
    subtitle: "Family friendly",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-1/original/99437893-7e64-49e5-bf62-8ae72a3d0321.png",
  },
  {
    title: "Ocean City, MD",
    subtitle: "Great for a weekend getaway",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-1/original/ee4a17b0-99b3-4f19-8b51-e901ff279563.png",
  },
  {
    title: "Orlando, FL",
    subtitle: "For sights like Walt Disney World Resort",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-1/original/fa207fff-f2dc-4bf9-aa7c-d741bf9f621c.png",
  },
  {
    title: "Outer Banks",
    subtitle: "Family friendly",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-2/original/fe0f85aa-ae44-4889-888c-ab6e3ff02e30.png",
  },
  {
    title: "Richmond, VA",
    subtitle: "Great for a weekend getaway",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-1/original/8277efe7-2b30-4d02-9521-fa9bbf579667.png",
  },
  {
    title: "New York, NY",
    subtitle: "Family friendly",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-2/original/5b9968b7-ad38-46e6-9577-2a3554758c6d.png",
  },
  {
    title: "Shenandoah, VA",
    subtitle: "For nature-lovers",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-2/original/fe23714b-eb18-469c-9e4e-fcf458ea62ed.png",
  },
  {
    title: "Miami Beach, FL",
    subtitle: "Popular beach destination",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-2/original/acbd8c1c-145d-4852-8377-978addf8b029.png",
  },
  {
    title: "Miami, FL",
    subtitle: "Family friendly",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-1/original/e08aa790-1daa-4665-ad59-55bed16435ea.png",
  },
  {
    title: "San Juan, Puerto Rico",
    subtitle: "For sights like Castillo San Felipe del Morro",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-2/original/e91be88b-ad74-4cb3-be2c-d7462bc1cb6f.png",
  },
  {
    title: "Massanutten, VA",
    subtitle: "Great for a weekend getaway",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-2/original/7bb9b6d7-952f-4fb7-8d7d-d3718dfa63b2.png",
  },
  {
    title: "Nashville, TN",
    subtitle: "Family friendly",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-2/original/63747d92-edc8-4479-98cb-c2b792c4e086.png",
  },
  {
    title: "Charlotte, NC",
    subtitle: "For sights like Carowinds",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-2/original/439c14d5-5ae0-4f2c-a70a-af8d1e9ed7bd.png",
  },
  {
    title: "Kissimmee, FL",
    subtitle: "Family friendly",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-1/original/73966157-d937-494f-858b-962da9f24e8a.png",
  },
  {
    title: "Fort Lauderdale, FL",
    subtitle: "Family friendly",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-1/original/7a891a2c-4e67-4309-8292-854c7ae18e73.png",
  },
  {
    title: "Gatlinburg, TN",
    subtitle: "For nature-lovers",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-1/original/1f9cf4a3-3653-4a28-992d-efcbbf5fd2ba.png",
  },
  {
    title: "North Myrtle Beach, SC",
    subtitle: "Family friendly",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-1/original/a1684b0b-ec5c-4193-b67b-7388aea59629.png",
  },
  {
    title: "Luray, VA",
    subtitle: "Near you",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-1/original/7795624e-1e0b-4de1-9068-488e67a13556.png",
  },
  {
    title: "Philadelphia, PA",
    subtitle: "For sights like Reading Terminal Market",
    icon:
      "https://a0.muscache.com/im/pictures/airbnb-platform-assets/AirbnbPlatformAssets-hawaii-autosuggest-destination-icons-2/original/66952b5f-fcd1-4cf3-b1a0-5d8eaaeb7dc8.png",
  },
];

const DestinationListItem = ({ icon, title, subtitle, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 px-4 py-3 hover:bg-[#f7f7f7] rounded-2xl text-left"
      style={{ fontFamily: '"Airbnb Cereal VF", Circular, -apple-system, system-ui, Roboto, "Helvetica Neue", sans-serif' }}
    >
      <div className="rounded-2xl overflow-hidden" style={{ width: 56, height: 56 }}>
        <img src={icon} alt="" className="w-full h-full object-cover" />
      </div>
      <div className="flex flex-col">
        <span className="text-[14px] leading-[18px] font-medium text-[#222222]">{title}</span>
        <span className="text-[12px] leading-[16px] font-normal text-[#222222]">{subtitle}</span>
      </div>
    </button>
  );
};

const Destination = () => {
  const dispatch = useDispatch();

  const handleSelect = (label: string) => {
    dispatch(setRegion("all"));
    dispatch(setDestinationInputVal(label));
    dispatch(setMinimizeFormBtn(""));
    dispatch(setOpenName("checkIn"));
    dispatch(setActiveInput("checkIn"));
  };

  return (
    <div className="pt-6 px-4 shadow-2xl rounded-[2rem] z-50 w-full pb-4 bg-white">
      <div className="w-full">
        <p
          className="mb-3 text-[12px] leading-4 font-normal text-[#222222]"
          style={{ fontFamily: '"Airbnb Cereal VF", Circular, -apple-system, system-ui, Roboto, "Helvetica Neue", sans-serif' }}
        >
          Suggested destinations
        </p>
        <div className="flex flex-col gap-1 max-h-[420px] overflow-y-auto pr-1">
          {LIST_ITEMS.map((it, idx) => (
            <DestinationListItem
              key={`${it.title}-${idx}`}
              icon={it.icon}
              title={it.title}
              subtitle={it.subtitle}
              onClick={() => handleSelect(it.title)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Destination;
