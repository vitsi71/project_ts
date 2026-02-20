export type ResponseOperationType={
    id: number,
    type: CategoriesType,
    amount: number,
    date: string,
    comment: string,
    category: string
}
export enum CategoriesType{
    expense='expense',
    income='income'

}