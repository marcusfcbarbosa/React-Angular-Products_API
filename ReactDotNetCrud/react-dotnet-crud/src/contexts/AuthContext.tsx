
import {
  createContext,
  useContext,
  useState,
  type ReactNode
} from 'react';

type AuthContextType = {
  token: string | null;
  isAuthenticated: boolean;
  setAuthToken: (token: string) => void;
  logout: () => void;
};


const TOKEN_KEY = 'auth_token';

//cria um contexto que os componente poderam acessar para saber se o usuario esta logado ou nao, e tambem para setar o token de autenticacao
const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = { children: ReactNode; };

function getStoreToken(): string | null {

  try{
      return localStorage.getItem(TOKEN_KEY);
  }catch{
    return null;
  }
}

//children sao os componentes colocados dentro do AuthProvider, que terao acesso ao contexto de autenticacao
export function AuthProvider({ children }: AuthProviderProps) {
  
  const [token, setToken] = useState<string | null>(getStoreToken);

  const isAuthenticated = token !== null;

  function setAuthToken(newToken: string | null) {
    setToken(newToken);

    try{

      localStorage.setItem(TOKEN_KEY, newToken || '');
    }catch{

    }
  }

  function logout() {
    setToken(null);
    try{
      localStorage.removeItem(TOKEN_KEY);
    }catch{
    }
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        isAuthenticated,
        setAuthToken,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {

  const context = useContext(AuthContext);//WebHook Nativo do React que permite acessar o contexto de autenticacao, que foi criado com createContext e fornecido com AuthProvider
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;

}
