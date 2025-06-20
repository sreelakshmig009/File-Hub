import axios from 'axios';
import { fileService } from '@/services/fileService';

const mockAxiosInstance = {
  get: jest.fn(),
  post: jest.fn(),
  delete: jest.fn(),
};

jest.mock('axios', () => {
  const actualAxios = jest.requireActual('axios');
  return {
    __esModule: true,
    ...actualAxios,
    default: Object.assign(() => mockAxiosInstance, {
      create: jest.fn(() => mockAxiosInstance),
      get: jest.fn(),
      post: jest.fn(),
      delete: jest.fn(),
      isAxiosError: actualAxios.isAxiosError,
    }),
  };
});

beforeAll(() => {
  process.env.REACT_APP_API_URL = 'http://localhost:8000/api';

  global.URL.createObjectURL = jest.fn(() => 'mock-url');
  global.URL.revokeObjectURL = jest.fn();
  document.body.appendChild = jest.fn();
  document.body.removeChild = jest.fn();
});

describe('fileService', () => {
  const mockFileId = '00000000-0000-0000-0000-000000000001';
  const mockFile = new File(['test'], 'test.jpg');

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('deleteFile', () => {
    it('deletes successfully', async () => {
      (axios.delete as jest.Mock).mockResolvedValue({ status: 204 });

      await expect(fileService.deleteFile(mockFileId)).resolves.not.toThrow();

      expect(axios.delete).toHaveBeenCalledWith(
        `${process.env.REACT_APP_API_URL}/files/${mockFileId}/`
      );
    });
  });

  describe('downloadFile', () => {
    it('downloads successfully', async () => {
      const mockBlob = new Blob(['test']);
      (axios.get as jest.Mock).mockResolvedValue({ data: mockBlob });

      await expect(
        fileService.downloadFile(mockFileId, 'test.jpg')
      ).resolves.not.toThrow();

      expect(global.URL.createObjectURL).toHaveBeenCalled();
      expect(global.URL.revokeObjectURL).toHaveBeenCalled();
    });

    it('throws specific error on failure', async () => {
      (axios.get as jest.Mock).mockRejectedValue(new Error('Network Error'));

      await expect(
        fileService.downloadFile(mockFileId, 'test.jpg')
      ).rejects.toThrow('Network Error');
    });
  });

  describe('uploadFile', () => {
    it('uploads successfully', async () => {
      const mockResponse = { id: mockFileId };
      (axios.post as jest.Mock).mockResolvedValue({ data: mockResponse });

      const result = await fileService.uploadFile(mockFile);

      expect(result).toEqual(mockResponse);
    });
  });
});
