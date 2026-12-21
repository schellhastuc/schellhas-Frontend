import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { errorMessage, post } from '../../api/client';
import { useMe } from '../../api/admin';
import { Button, ErrorBox, Field, Input } from '../../components/ui';
import Logo from '../../components/Logo';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const me = useMe();
  const login = useMutation({
    mutationFn: () => post('/auth/login', { username, password }),
    onSuccess: (data) => {
      qc.setQueryData(['me'], data);
      navigate(location.state?.from || '/admin/productos', { replace: true });
    },
  });

  if (me.data) return <Navigate to="/admin/productos" replace />;

  return (
    <div className="grid min-h-screen place-items-center bg-ink px-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          login.mutate();
        }}
        className="w-full max-w-sm rounded-3xl bg-white p-8"
      >
        <div className="mb-6 flex justify-center">
          <Logo className="h-14" />
        </div>
        <h1 className="mb-6 text-center text-xl font-semibold">Panel interno</h1>
        <div className="space-y-4">
          <Field label="Usuario" htmlFor="username">
            <Input
              id="username"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </Field>
          <Field label="Contraseña" htmlFor="password">
            <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          {login.isError && <ErrorBox>{errorMessage(login.error)}</ErrorBox>}
          <Button type="submit" className="w-full" loading={login.isPending}>
            Entrar
          </Button>
        </div>
      </form>
    </div>
  );
}
