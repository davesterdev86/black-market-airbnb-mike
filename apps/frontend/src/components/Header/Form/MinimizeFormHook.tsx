// @ts-nocheck
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import {
  setActiveInput,
  setCurrentMonth,
  setHoverInput,
  setOpenName,
} from "../../../redux/mainFormSlice";

export const useMinimizeFormOnOutsideClick = (
  {
    modalRef,
    buttonRef,
    checkInRef,
    checkOutRef,
    addGuestRef,
    monthRef,
    flexibleRef,
  },
  isCalendarModalOpen,
  selectedStartDate,
  selectedEndDate
) => {
  const dispatch = useDispatch();

  useEffect(() => {
    function handleClick(e) {
      if (isCalendarModalOpen) return;

      if (
        !modalRef.current?.contains(e.target) &&
        !buttonRef.current?.contains(e.target) &&
        !checkInRef.current?.contains(e.target) &&
        !checkOutRef.current?.contains(e.target) &&
        !addGuestRef.current?.contains(e.target) &&
        !monthRef.current?.contains(e.target) &&
        !flexibleRef.current?.contains(e.target)
      ) {
        dispatch(setActiveInput(""));
        dispatch(setOpenName(""));
        dispatch(setHoverInput(null));
      }

      if (selectedStartDate && selectedEndDate) return;

      if (
        checkInRef?.current &&
        !checkInRef.current?.contains(e.target) &&
        checkOutRef?.current &&
        !checkOutRef.current?.contains(e.target) &&
        addGuestRef?.current &&
        modalRef?.current &&
        !modalRef.current?.contains(e.target)
      ) {
        dispatch(setCurrentMonth(new Date()));
      }
    }

    document.addEventListener("click", handleClick, true);

    return () => {
      document.removeEventListener("click", handleClick, true);
    };
  }, [
    dispatch,
    selectedStartDate,
    selectedEndDate,
    isCalendarModalOpen,
    modalRef,
    buttonRef,
    checkInRef,
    checkOutRef,
    addGuestRef,
    monthRef,
    flexibleRef,
  ]);
};


