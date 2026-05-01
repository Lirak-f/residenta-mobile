import { useMutation, useQuery } from "@tanstack/react-query";
import { apiClient } from "./client";
import { useAuthStore } from "../store/authStore";
import { AuthResponse, RegisterResponse } from "../types";

interface LoginInput {
  email: string;
  password: string;
}

interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  role?: "RESIDENT";
  buildingCode?: string;
  apartmentNumber?: string;
}

interface VerifyEmailInput {
  email: string;
  code: string;
}

interface ForgotPasswordInput {
  email: string;
}

interface ResetPasswordInput {
  email: string;
  code: string;
  newPassword: string;
}

export interface Building {
  id: string;
  name: string;
  address: string;
}

export const useLogin = () => {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: async (data: LoginInput) => {
      const response = await apiClient.post<AuthResponse>(
        "/api/auth/login",
        data,
      );
      return response.data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.token);
    },
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: async (data: RegisterInput) => {
      const response = await apiClient.post<RegisterResponse>(
        "/api/auth/register",
        data,
      );
      return response.data;
    },
  });
};

export const useVerifyEmail = () => {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: async (data: VerifyEmailInput) => {
      const response = await apiClient.post<AuthResponse>(
        "/api/auth/verify-email",
        data,
      );
      return response.data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.token);
    },
  });
};

export const useResendVerification = () => {
  return useMutation({
    mutationFn: async (data: { email: string }) => {
      const response = await apiClient.post(
        "/api/auth/resend-verification",
        data,
      );
      return response.data;
    },
  });
};

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: async (data: ForgotPasswordInput) => {
      const response = await apiClient.post("/api/auth/forgot-password", data);
      return response.data;
    },
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationFn: async (data: ResetPasswordInput) => {
      const response = await apiClient.post("/api/auth/reset-password", data);
      return response.data;
    },
  });
};

export const useBuildings = () => {
  return useQuery<Building[]>({
    queryKey: ["buildings"],
    queryFn: async () => {
      const response = await apiClient.get("/api/buildings");
      return response.data;
    },
  });
};

export const useMe = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const response = await apiClient.get("/api/auth/me");
      return response.data;
    },
    enabled: isAuthenticated,
  });
};
