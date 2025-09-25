import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Search } from 'lucide-react';
import { setMinimize } from '../../redux/AppSlice';
import { setActiveInput, setOpenName, setMinimizeFormBtn } from '../../redux/mainFormSlice';
import houseIcon from '../../asset/house.png';

const MinimizedSearchForm = () => {
  const dispatch = useDispatch();
  const { displaySearch, displaySearchWeek, displayGuestInput } = useSelector(
    (store: any) => store.form,
  );

  const handleClick = (type: string) => {
    dispatch(setMinimize(true));
    dispatch(setMinimizeFormBtn(type));
    dispatch(
      setActiveInput(
        type === 'anywhere' ? 'destination' : type === 'week' ? 'checkIn' : 'addGuest',
      ),
    );
    setTimeout(
      () =>
        dispatch(
          setOpenName(
            type === 'anywhere' ? 'destination' : type === 'week' ? 'checkIn' : 'addGuest',
          ),
        ),
      200,
    );
  };

  return (
    <div className="flex items-center justify-center">
      <div className="flex items-center bg-white border border-gray-300 rounded-full shadow-sm hover:shadow-md transition-shadow duration-200">
        {/* Where */}
        <button
          onClick={() => handleClick('anywhere')}
          className="flex items-center px-6 py-3 hover:bg-gray-50 rounded-l-full transition-colors duration-200"
        >
          <div className="text-sm text-gray-900 max-w-[120px] truncate">
            {displaySearch || 'Anywhere'}
          </div>
        </button>

        <div className="w-px h-8 bg-gray-300"></div>

        {/* When */}
        <button
          onClick={() => handleClick('week')}
          className="flex items-center px-6 py-3 hover:bg-gray-50 transition-colors duration-200"
        >
          <div className="text-sm text-gray-900 max-w-[120px] truncate">
            {displaySearchWeek || 'Any week'}
          </div>
        </button>

        <div className="w-px h-8 bg-gray-300"></div>

        {/* Who */}
        <button
          onClick={() => handleClick('guest')}
          className="flex items-center px-6 py-3 hover:bg-gray-50 transition-colors duration-200"
        >
          <div className="text-sm text-gray-900 max-w-[120px] truncate text-[14px] h-[2.5rem]">
            {displayGuestInput || 'Add guests'}
          </div>
        </button>

        {/* Search Button */}
        <div className="pl-2 pr-2">
          <button className="flex items-center justify-center w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors duration-200">
            <Search className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MinimizedSearchForm;
