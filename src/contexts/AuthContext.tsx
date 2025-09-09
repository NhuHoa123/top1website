import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
  phone?: string;
  loyaltyPoints?: number;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

// Demo users with only serializable data
const demoUsers = [
  {
    id: '1',
    email: 'admin@barbershop.com',
    password: 'admin123',
    name: 'Admin User',
    role: 'admin' as const,
    phone: '0901234567',
  },
  {
    id: '2',
    email: 'customer@example.com',
    password: 'customer123',
    name: 'Nguyễn Văn An',
    role: 'customer' as const,
    phone: '0912345678',
    loyaltyPoints: 150,
  },
  {
    id: '3',
    email: 'customer@demo.com',
    password: 'demo123',
    name: 'Demo Customer',
    role: 'customer' as const,
    phone: '0555666777',
    loyaltyPoints: 50,
  },
  {
    id: '4',
    email: 'admin@demo.com',
    password: 'admin123',
    name: 'Demo Admin',
    role: 'admin' as const,
    phone: '0444555666',
  }
];

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    const savedUser = localStorage.getItem('barbershop_user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        // Ensure the user object only contains serializable data
        const cleanUser: User = {
          id: userData.id,
          email: userData.email,
          name: userData.name,
          role: userData.role,
          phone: userData.phone,
          loyaltyPoints: userData.loyaltyPoints
        };
        setUser(cleanUser);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('barbershop_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Find user in demo data
      const foundUser = demoUsers.find(u => u.email === email && u.password === password);
      
      if (foundUser) {
        // Create clean user object without password
        const cleanUser: User = {
          id: foundUser.id,
          email: foundUser.email,
          name: foundUser.name,
          role: foundUser.role,
          phone: foundUser.phone,
          loyaltyPoints: foundUser.loyaltyPoints
        };
        
        setUser(cleanUser);
        localStorage.setItem('barbershop_user', JSON.stringify(cleanUser));
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check if email already exists
      const emailExists = demoUsers.some(u => u.email === email);
      if (emailExists) {
        return false;
      }
      
      const newUser: User = {
        id: Date.now().toString(),
        email,
        name,
        role: 'customer',
        loyaltyPoints: 0
      };
      
      setUser(newUser);
      localStorage.setItem('barbershop_user', JSON.stringify(newUser));
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('barbershop_user');
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    register,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};