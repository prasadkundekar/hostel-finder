import { useState } from 'react';
import { HiOutlineSearch, HiOutlineLocationMarker, HiOutlineCalendar, HiOutlineUserGroup } from 'react-icons/hi';
import { Input } from '../common/Input';
import { Button } from '../common/Button';

export const SearchBar = ({ onSearch, loading = false }) => {
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [guests, setGuests] = useState('1');

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch({ location, checkIn, guests });
  };

  return (
    <form
      onSubmit={handleSearch}
      className="w-full bg-white dark:bg-surface-800 rounded-2xl shadow-lg p-6 border border-surface-200 dark:border-surface-700"
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <Input
          label="Location"
          placeholder="Enter city or area"
          startIcon={<HiOutlineLocationMarker className="w-5 h-5" />}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <Input
          label="Check-in Date"
          type="date"
          startIcon={<HiOutlineCalendar className="w-5 h-5" />}
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
        />
        <Input
          label="Guests"
          type="number"
          min="1"
          max="8"
          startIcon={<HiOutlineUserGroup className="w-5 h-5" />}
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
        />
        <Button type="submit" isLoading={loading} className="w-full">
          <HiOutlineSearch className="w-5 h-5" />
          Search
        </Button>
      </div>
    </form>
  );
};
