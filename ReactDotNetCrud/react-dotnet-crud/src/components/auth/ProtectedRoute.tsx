import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../contexts/AuthContext";


export function ProtectedRoute() {
    //consult o estado compartilhado do contexto de autenticação
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) {
        //navigate('/dashboard', { replace: true });
        return  <Navigate to="/login" replace />;
    }
    //e onde o React Router renderia a rota filha 
    return <Outlet/>
}
