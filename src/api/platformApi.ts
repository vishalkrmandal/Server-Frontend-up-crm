import { apiClient } from './apiClient';

export interface PlatformLinks {
  _id: string;
  playStore: string;
  appStore: string;
  desktop: string;
  mac: string;
  webPlatform: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Banner {
  _id: string;
  imageUrl: string;
  size: 'small' | 'medium' | 'large' | 'full';
  isActive: boolean;
  uploadedBy?: string;
  createdAt: string;
  updatedAt: string;
}

class PlatformApiService {
  // Admin - Links
  async getAdminLinks(): Promise<PlatformLinks> {
    const response = await apiClient.get('/api/admin/platform-links');
    return response.data.data;
  }

  async updateLinks(data: Partial<PlatformLinks>): Promise<PlatformLinks> {
    const response = await apiClient.put('/api/admin/platform-links', data);
    return response.data.data;
  }

  async deleteLink(platform: string): Promise<PlatformLinks> {
    const response = await apiClient.delete(`/api/admin/platform-links/${platform}`);
    return response.data.data;
  }

  // Admin - Banners
  async getAdminBanners(): Promise<Banner[]> {
    const response = await apiClient.get('/api/admin/banners');
    return response.data.data;
  }

  async uploadBanner(file: File, size: string): Promise<Banner> {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('size', size);

    const response = await apiClient.post('/api/admin/banners', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  }

  async updateBanner(id: string, file: File | null, size?: string, isActive?: boolean): Promise<Banner> {
    const formData = new FormData();
    if (file) formData.append('image', file);
    if (size) formData.append('size', size);
    if (isActive !== undefined) formData.append('isActive', String(isActive));

    const response = await apiClient.put(`/api/admin/banners/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  }

  async deleteBanner(id: string): Promise<void> {
    await apiClient.delete(`/api/admin/banners/${id}`);
  }

  // Client - Links
  async getClientLinks(): Promise<PlatformLinks> {
    const response = await apiClient.get('/api/client/platform/links');
    return response.data.data;
  }

  // Client - Banners
  async getActiveBanners(): Promise<Banner[]> {
    const response = await apiClient.get('/api/client/banners/active');
    return response.data.data;
  }
}

export const platformApi = new PlatformApiService();