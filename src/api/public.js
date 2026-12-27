import { useQuery } from '@tanstack/react-query';
import { get } from './client';

export const useHome = () => useQuery({ queryKey: ['public', 'home'], queryFn: () => get('/public/home') });
export const useBranches = () => useQuery({ queryKey: ['public', 'branches'], queryFn: () => get('/public/branches'), staleTime: Infinity });
export const usePublicCategories = () => useQuery({ queryKey: ['public', 'categories'], queryFn: () => get('/public/categories'), staleTime: 5 * 60_000 });
export const usePublicBrands = () => useQuery({ queryKey: ['public', 'brands'], queryFn: () => get('/public/brands'), staleTime: 5 * 60_000 });
export const usePublicProducts = (params) =>
  useQuery({ queryKey: ['public', 'products', params], queryFn: () => get('/public/products', params), placeholderData: (prev) => prev });
export const usePublicProduct = (slug) => useQuery({ queryKey: ['public', 'product', slug], queryFn: () => get(`/public/products/${slug}`), enabled: !!slug });
export const usePublicPromotions = () => useQuery({ queryKey: ['public', 'promotions'], queryFn: () => get('/public/promotions') });
export const usePublicPromotion = (slug) =>
  useQuery({ queryKey: ['public', 'promotion', slug], queryFn: () => get(`/public/promotions/${slug}`), enabled: !!slug, retry: false });
export const usePublicServices = () => useQuery({ queryKey: ['public', 'services'], queryFn: () => get('/public/services') });
