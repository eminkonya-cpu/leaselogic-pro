import type { FinanceExpenses } from "@/lib/financeExpenseCatalog";
import type { CatalogSelection } from "@/lib/catalogPrices";

export function promoNoop() {}

export function promoParamChange(_key: string, _value: string | number) {}

export function promoExpenseChange(_key: string, _value: number) {}

export function promoExpensesReplace(_next: FinanceExpenses) {}

export function promoCatalogToggle(
  _categoryId: keyof CatalogSelection,
  _itemId: string,
) {}
