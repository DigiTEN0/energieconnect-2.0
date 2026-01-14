import { createContext, useContext, useState, ReactNode, useEffect } from "react";

export type UserRole = "admin" | "inspecteur" | "support" | "klant";

export interface User {
  id: string;
  naam: string;
  email: string;
  role: UserRole;
  approved: boolean;
  password?: string;
  locatie?: string; // Toegevoegd voor medewerker koppeling
}

interface AuthContextType {
  user: User | null;
  users: User[];
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: Omit<User, "id" | "approved">) => void;
  approveUser: (userId: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "admin123";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem("crm_users");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "admin-1",
        naam: "System Admin",
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        role: "admin",
        approved: true,
      },
    ];
  });

  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("crm_current_user");
    if (saved) return JSON.parse(saved);
    return null;
  });

  useEffect(() => {
    localStorage.setItem("crm_users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("crm_current_user", JSON.stringify(user));
  }, [user]);

  const login = async (email: string, password: string) => {
    const foundUser = users.find((u) => u.email === email && u.password === password);
    if (foundUser) {
      if (!foundUser.approved) {
        throw new Error("Uw account wacht op goedkeuring door een administrator.");
      }
      setUser(foundUser);
      return true;
    }
    return false;
  };

  const register = (userData: Omit<User, "id" | "approved">, autoApprove: boolean = false) => {
    const newUser: User = {
      ...userData,
      id: Math.random().toString(36).substr(2, 9),
      approved: autoApprove,
    };
    setUsers((prev) => [...prev, newUser]);
  };

  const approveUser = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, approved: true } : u))
    );
  };

  const deleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const toggleUserStatus = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, approved: !u.approved } : u))
    );
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        users,
        login,
        register,
        approveUser,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
