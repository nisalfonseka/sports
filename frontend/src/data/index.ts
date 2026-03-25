export const generateTimeSlots = (openingTime: string, closingTime: string): string[] => {
  const slots: string[] = [];
  const start = parseInt(openingTime.split(':')[0]);
  const end = parseInt(closingTime.split(':')[0]);

  for (let hour = start; hour < end; hour++) {
    slots.push(`${hour.toString().padStart(2, '0')}:00`);
  }

  return slots;
};
