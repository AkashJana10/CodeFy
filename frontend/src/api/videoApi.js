import axiosClient from "../utils/axiosClient";

const videoApi = {
  createVideo: async (problemId) => {
    try {
      const response = await axiosClient.get(`/video/create/:${problemId}`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to create video"
      );
    }
  },
  saveVideo: async () => {
    try {
      const response = await axiosClient.post("/video/save");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to create video"
      );
    }
  },
  deleteVideo: async (problemId) => {
    try {
      const response = await axiosClient.delete(`/video/delete/:${problemId}`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to delete video"
      );
    }
  },
  getVideo: async (problemId) => {
    try {
      const response = await axiosClient.get(`/video/show/:${problemId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to get video");
    }
  },
};
export default videoApi;
