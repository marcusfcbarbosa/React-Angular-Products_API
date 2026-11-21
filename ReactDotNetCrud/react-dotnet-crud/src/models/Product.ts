export type Product = {
    id:number;
    name:string;
    price:number;
};


export type CreateProductRequest = {
    name:string;
    price:number;
};


export type UpdateProductRequest = {
    name:string;
    price:number;
}