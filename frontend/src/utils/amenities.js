import {
  HiOutlineWifi,
  HiOutlineSparkles,
  HiOutlineCake,
  HiOutlineShieldCheck,
  HiOutlineLightningBolt,
  HiOutlineBookOpen,
  HiOutlineDesktopComputer,
  HiOutlineHeart,
  HiOutlineCheckCircle,
  HiOutlineTruck,
  HiOutlineHome,
  HiOutlineFire,
} from 'react-icons/hi';

export const AMENITY_META = {
  wifi: { label: 'High-Speed WiFi', shortLabel: 'WiFi', icon: HiOutlineWifi },
  ac: { label: 'Air Conditioning', shortLabel: 'AC', icon: HiOutlineSparkles },
  food: { label: 'Meals Included', shortLabel: 'Meals', icon: HiOutlineCake },
  laundry: { label: 'Laundry Service', shortLabel: 'Laundry', icon: HiOutlineCheckCircle },
  parking: { label: 'Parking', shortLabel: 'Parking', icon: HiOutlineTruck },
  gym: { label: 'Fitness Gym', shortLabel: 'Gym', icon: HiOutlineFire },
  library: { label: 'Library', shortLabel: 'Library', icon: HiOutlineBookOpen },
  cctv: { label: '24/7 CCTV Security', shortLabel: 'CCTV', icon: HiOutlineShieldCheck },
  power_backup: { label: 'Power Backup', shortLabel: 'Power Backup', icon: HiOutlineLightningBolt },
  hot_water: { label: 'Hot Water', shortLabel: 'Hot Water', icon: HiOutlineFire },
  study_room: { label: 'Study Room', shortLabel: 'Study Room', icon: HiOutlineBookOpen },
  attached_bathroom: { label: 'Attached Bath', shortLabel: 'Attached Bath', icon: HiOutlineHome },
  tv: { label: 'Common TV', shortLabel: 'TV', icon: HiOutlineDesktopComputer },
  refrigerator: { label: 'Refrigerator', shortLabel: 'Fridge', icon: HiOutlineCheckCircle },
  water_purifier: { label: 'RO Drinking Water', shortLabel: 'RO Water', icon: HiOutlineCheckCircle },
  medical: { label: 'Medical Support', shortLabel: 'Medical', icon: HiOutlineHeart },
};

export const getAmenityMeta = (key) =>
  AMENITY_META[key] || {
    label: key.replace(/_/g, ' '),
    shortLabel: key.replace(/_/g, ' '),
    icon: HiOutlineCheckCircle,
  };

