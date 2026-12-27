import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { del, get, patch, post } from './client';

export const useMe = () => useQuery({ queryKey: ['me'], queryFn: () => get('/auth/me'), retry: false, staleTime: 5 * 60_000 });

/** Mutation que invalida las queries indicadas (y las públicas) al terminar. */
export function useAdminMutation(mutationFn, invalidate = []) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      invalidate.forEach((key) => qc.invalidateQueries({ queryKey: [key] }));
      qc.invalidateQueries({ queryKey: ['public'] });
    },
  });
}

export const useAdminList = (key, url, params) =>
  useQuery({ queryKey: [key, params], queryFn: () => get(url, params), placeholderData: (prev) => prev });

export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: () => get('/admin/categories') });
export const useProductOptions = () => useQuery({ queryKey: ['products', 'options'], queryFn: () => get('/admin/products/options') });

export { del, get, patch, post };
