import { MealOption, Seat } from '../../services/models/flight-details.model';

export function normalizePreferenceValue(value: string | null | undefined): string {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+seats?$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function pickAvailableSeatByPreference(
  seats: Seat[],
  preference: string | null | undefined,
  takenSeatIds: ReadonlySet<number>,
): Seat | null {
  const preferredType = normalizePreferenceValue(preference);
  if (!preferredType) {
    return null;
  }
  return seats.find((seat) => {
    if (seat.status !== 'available' || takenSeatIds.has(seat.id)) {
      return false;
    }
    const seatType = normalizePreferenceValue(seat.seat_type);
    const position = normalizePreferenceValue(seat.position);
    return seatType === preferredType || position === preferredType;
  }) ?? null;
}

export function matchMealByPreference(
  meals: MealOption[],
  preference: string | null | undefined,
): MealOption | null {
  const preferredMeal = normalizePreferenceValue(preference);
  if (!preferredMeal || !meals.length) {
    return null;
  }
  const wantsNonVegetarian =
    preferredMeal.includes('non veg') ||
    preferredMeal.includes('non vegetarian') ||
    preferredMeal === 'nonvegetarian';
  const wantsVegetarian = !wantsNonVegetarian && (preferredMeal.includes('veg') || preferredMeal === 'vegetarian');
  const wantsVegan = preferredMeal.includes('vegan');

  const scored = meals
    .map((meal) => ({
      meal,
      haystack: normalizePreferenceValue(`${meal.meal_type} ${meal.name} ${meal.description}`),
    }))
    .filter(({ haystack }) => {
      if (wantsVegan) {
        return haystack.includes('vegan');
      }
      if (wantsNonVegetarian) {
        return haystack.includes('non veg') || haystack.includes('non vegetarian') || haystack.includes('nonvegetarian');
      }
      if (wantsVegetarian) {
        const isNonVeg =
          haystack.includes('non veg') ||
          haystack.includes('non vegetarian') ||
          haystack.includes('nonvegetarian');
        return !isNonVeg && (haystack.includes('veg') || haystack.includes('vegetarian'));
      }
      return haystack.includes(preferredMeal);
    });

  return scored[0]?.meal ?? null;
}
