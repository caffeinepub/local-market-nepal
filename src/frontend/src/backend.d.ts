import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Product {
    id: string;
    sellerPhone: string;
    name: string;
    shopLocation: string;
    sellerName: string;
    category: ProductCategory;
    sellerId: Principal;
    photo: ExternalBlob;
    price: string;
}
export interface UserProfile {
    name: string;
    role: UserRole;
    shopName?: string;
    phone?: string;
    location?: string;
}
export enum ProductCategory {
    gas = "gas",
    other = "other",
    fish = "fish",
    meat = "meat",
    fruits = "fruits",
    vegetables = "vegetables"
}
export enum UserRole {
    seller = "seller",
    buyer = "buyer"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    createProduct(name: string, category: ProductCategory, price: string, photo: ExternalBlob, shopLocation: string, sellerPhone: string, sellerName: string): Promise<string>;
    deleteProduct(productId: string): Promise<void>;
    getAllProducts(): Promise<Array<Product>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getProductsByCategory(category: ProductCategory): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initializeSampleData(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchProductsByName(keyword: string): Promise<Array<Product>>;
    updateProduct(productId: string, name: string, category: ProductCategory, price: string, photo: ExternalBlob, shopLocation: string, sellerPhone: string, sellerName: string): Promise<void>;
}
