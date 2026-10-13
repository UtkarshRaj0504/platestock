import { User, Role } from '../types';

/**
 * Permission utility functions for role-based access control
 * Used to check if a user has access to admin-only features
 */

export const canAccessRecipes = (user: User | null): boolean => {
  return user?.role === Role.ADMIN;
};

export const canAccessInventory = (user: User | null): boolean => {
  return user?.role === Role.ADMIN;
};

export const canAccessReorder = (user: User | null): boolean => {
  return user?.role === Role.ADMIN;
};

export const canAccessWaste = (user: User | null): boolean => {
  return user?.role === Role.ADMIN;
};

export const canViewCosts = (user: User | null): boolean => {
  return user?.role === Role.ADMIN;
};

export const isAdmin = (user: User | null): boolean => {
  return user?.role === Role.ADMIN;
};
