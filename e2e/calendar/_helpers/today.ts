import { DateTime } from 'luxon';

// The day the phone month view opens on. A spec that plans its meals for today never has to tap a day.
export const today = () => DateTime.now() as DateTime<true>;
