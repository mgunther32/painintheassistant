import type { FoodItem } from '../types'

// A quick-add library of common foods. Values are per the listed serving.
export const FOODS: FoodItem[] = [
  // Protein
  { name: 'Chicken Breast', serving: '100 g cooked', calories: 165, protein: 31, carbs: 0, fat: 3.6, category: 'Protein' },
  { name: 'Lean Ground Beef (90/10)', serving: '100 g cooked', calories: 217, protein: 26, carbs: 0, fat: 12, category: 'Protein' },
  { name: 'Salmon', serving: '100 g cooked', calories: 208, protein: 20, carbs: 0, fat: 13, category: 'Protein' },
  { name: 'Tuna (canned in water)', serving: '100 g', calories: 116, protein: 26, carbs: 0, fat: 1, category: 'Protein' },
  { name: 'Eggs', serving: '2 large', calories: 156, protein: 13, carbs: 1, fat: 11, category: 'Protein' },
  { name: 'Egg Whites', serving: '100 g', calories: 52, protein: 11, carbs: 0.7, fat: 0.2, category: 'Protein' },
  { name: 'Greek Yogurt (nonfat)', serving: '170 g', calories: 100, protein: 17, carbs: 6, fat: 0, category: 'Protein' },
  { name: 'Cottage Cheese (low-fat)', serving: '100 g', calories: 72, protein: 12, carbs: 3, fat: 1, category: 'Protein' },
  { name: 'Whey Protein', serving: '1 scoop (30 g)', calories: 120, protein: 24, carbs: 3, fat: 1.5, category: 'Protein' },
  { name: 'Tofu (firm)', serving: '100 g', calories: 144, protein: 17, carbs: 3, fat: 9, category: 'Protein' },
  { name: 'Shrimp', serving: '100 g cooked', calories: 99, protein: 24, carbs: 0, fat: 0.3, category: 'Protein' },

  // Carbs
  { name: 'White Rice', serving: '1 cup cooked', calories: 205, protein: 4, carbs: 45, fat: 0.4, category: 'Carbs' },
  { name: 'Brown Rice', serving: '1 cup cooked', calories: 216, protein: 5, carbs: 45, fat: 1.8, category: 'Carbs' },
  { name: 'Oats (dry)', serving: '40 g', calories: 150, protein: 5, carbs: 27, fat: 3, category: 'Carbs' },
  { name: 'Sweet Potato', serving: '150 g', calories: 129, protein: 2, carbs: 30, fat: 0.2, category: 'Carbs' },
  { name: 'Whole Wheat Bread', serving: '1 slice', calories: 80, protein: 4, carbs: 14, fat: 1, category: 'Carbs' },
  { name: 'Pasta', serving: '1 cup cooked', calories: 220, protein: 8, carbs: 43, fat: 1.3, category: 'Carbs' },
  { name: 'Banana', serving: '1 medium', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, category: 'Carbs' },
  { name: 'Apple', serving: '1 medium', calories: 95, protein: 0.5, carbs: 25, fat: 0.3, category: 'Carbs' },
  { name: 'Berries (mixed)', serving: '1 cup', calories: 70, protein: 1, carbs: 17, fat: 0.5, category: 'Carbs' },
  { name: 'Potato', serving: '150 g', calories: 116, protein: 3, carbs: 26, fat: 0.2, category: 'Carbs' },

  // Fats
  { name: 'Almonds', serving: '28 g', calories: 164, protein: 6, carbs: 6, fat: 14, category: 'Fats' },
  { name: 'Peanut Butter', serving: '1 tbsp', calories: 94, protein: 4, carbs: 3, fat: 8, category: 'Fats' },
  { name: 'Olive Oil', serving: '1 tbsp', calories: 119, protein: 0, carbs: 0, fat: 14, category: 'Fats' },
  { name: 'Avocado', serving: '1/2 medium', calories: 120, protein: 1.5, carbs: 6, fat: 11, category: 'Fats' },
  { name: 'Cheddar Cheese', serving: '28 g', calories: 113, protein: 7, carbs: 0.4, fat: 9, category: 'Fats' },

  // Veg
  { name: 'Broccoli', serving: '100 g', calories: 34, protein: 2.8, carbs: 7, fat: 0.4, category: 'Vegetables' },
  { name: 'Spinach', serving: '100 g', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, category: 'Vegetables' },
  { name: 'Mixed Salad', serving: '100 g', calories: 20, protein: 1.5, carbs: 4, fat: 0.2, category: 'Vegetables' },
  { name: 'Green Beans', serving: '100 g', calories: 31, protein: 1.8, carbs: 7, fat: 0.1, category: 'Vegetables' },

  // Misc / meals
  { name: 'Protein Shake (water)', serving: '1 serving', calories: 130, protein: 25, carbs: 4, fat: 2, category: 'Meals' },
  { name: 'Chicken & Rice Bowl', serving: '1 bowl', calories: 550, protein: 45, carbs: 60, fat: 12, category: 'Meals' },
  { name: 'Turkey Sandwich', serving: '1', calories: 320, protein: 22, carbs: 38, fat: 8, category: 'Meals' },
  { name: 'Protein Bar', serving: '1 bar', calories: 210, protein: 20, carbs: 22, fat: 7, category: 'Meals' },
]

export const FOOD_CATEGORIES = [
  'Protein',
  'Carbs',
  'Fats',
  'Vegetables',
  'Meals',
] as const
