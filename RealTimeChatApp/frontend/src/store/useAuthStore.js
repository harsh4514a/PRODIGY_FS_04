import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const BASE_URL = import.meta.env.MODE === "development" ? "http://localhost:3000" : "/";

export const useAuthStore = create((set, get) => ({
  authUser: null,
  isCheckingAuth: true,
  isSigningUp: false,
  isLoggingIn: false,
  socket: null,
  onlineUsers: [],

  checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/auth/check");
      
      set({ authUser: res.data });
      get().connectSocket();
    } catch (error) {
      console.log("Error in authCheck:", error);
      set({ authUser: null });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  signup: async (data) => {
    set({ isSigningUp: true });
    try {
      const res = await axiosInstance.post("/auth/signup", data);
      set({ authUser: res.data });

      toast.success("Account created successfully!");
      get().connectSocket();
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async (data) => {
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post("/auth/login", data);
      set({ authUser: res.data });

      toast.success("Logged in successfully");

      get().connectSocket();
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
      set({ authUser: null });
      toast.success("Logged out successfully");
      get().disconnectSocket();
    } catch (error) {
      toast.error("Error logging out");
      console.log("Logout error:", error);
    }
  },

  updateProfile: async (data) => {
    try {
      const res = await axiosInstance.put("/auth/update-profile", data);
      set({ authUser: res.data });
      toast.success("Profile updated successfully");
    } catch (error) {
      console.log("Error in update profile:", error);
      toast.error(error.response.data.message);
    }
  },

  connectSocket: () => {
    const { authUser } = get();
    if (!authUser || get().socket?.connected) return;

    const socket = io(BASE_URL, {
      withCredentials: true, // this ensures cookies are sent with the connection
    });

    socket.connect();

    set({ socket });

    // listen for online users event
    socket.on("getOnlineUsers", (userIds) => {
      set({ onlineUsers: userIds });
    });
  },

  disconnectSocket: () => {
    if (get().socket?.connected) get().socket.disconnect();
  },
}));


// import { create } from "zustand";
// import { axiosInstance } from "../lib/axios";
// import toast from "react-hot-toast";
// import { io } from "socket.io-client";

// const BASE_URL =
//   import.meta.env.MODE === "development" ? "http://localhost:3000" : "/";

// // ✅ make sure all axiosInstance requests send cookies
// axiosInstance.defaults.withCredentials = true;

// export const useAuthStore = create((set, get) => ({
//   authUser: null,
//   isCheckingAuth: true,
//   isSigningUp: false,
//   isLoggingIn: false,
//   socket: null,
//   onlineUsers: [],

//   /* -------------------------- CHECK AUTH -------------------------- */
//   checkAuth: async () => {
//     set({ isCheckingAuth: true });

//     try {
//       const res = await axiosInstance.get("/auth/check", {
//         withCredentials: true, // extra safety
//       });

//       // backend should return the user object here
//       set({ authUser: res.data });
//       get().connectSocket();
//     } catch (error) {
//       // 401 just means "user not logged in" – not a fatal error
//       if (error?.response?.status === 401) {
//         set({ authUser: null });
//       } else {
//         console.log("Error in authCheck:", error);
//         set({ authUser: null });
//       }
//     } finally {
//       set({ isCheckingAuth: false });
//     }
//   },

//   /* --------------------------- SIGNUP ----------------------------- */
//   signup: async (data) => {
//     set({ isSigningUp: true });
//     try {
//       const res = await axiosInstance.post("/auth/signup", data, {
//         withCredentials: true,
//       });

//       set({ authUser: res.data });
//       toast.success("Account created successfully!");
//       get().connectSocket();
//     } catch (error) {
//       console.log("Signup error:", error);
//       toast.error(error?.response?.data?.message || "Signup failed");
//     } finally {
//       set({ isSigningUp: false });
//     }
//   },

//   /* ---------------------------- LOGIN ----------------------------- */
//   login: async (data) => {
//     set({ isLoggingIn: true });
//     try {
//       const res = await axiosInstance.post("/auth/login", data, {
//         withCredentials: true,
//       });

//       set({ authUser: res.data });
//       toast.success("Logged in successfully");
//       get().connectSocket();
//     } catch (error) {
//       console.log("Login error:", error);
//       toast.error(error?.response?.data?.message || "Login failed");
//     } finally {
//       set({ isLoggingIn: false });
//     }
//   },

//   /* ---------------------------- LOGOUT ---------------------------- */
//   logout: async () => {
//     try {
//       await axiosInstance.post(
//         "/auth/logout",
//         {},
//         { withCredentials: true }
//       );
//       set({ authUser: null });
//       toast.success("Logged out successfully");
//       get().disconnectSocket();
//     } catch (error) {
//       console.log("Logout error:", error);
//       toast.error("Error logging out");
//     }
//   },

//   /* ------------------------ UPDATE PROFILE ------------------------ */
//   updateProfile: async (data) => {
//     try {
//       const res = await axiosInstance.put("/auth/update-profile", data, {
//         withCredentials: true,
//       });

//       set({ authUser: res.data });
//       toast.success("Profile updated successfully");
//     } catch (error) {
//       console.log("Error in update profile:", error);
//       toast.error(error?.response?.data?.message || "Update failed");
//     }
//   },

//   /* ----------------------- SOCKET CONNECTION ---------------------- */
//   connectSocket: () => {
//     const { authUser, socket } = get();

//     // no user OR already connected → do nothing
//     if (!authUser || socket?.connected) return;

//     const newSocket = io(BASE_URL, {
//       withCredentials: true, // send auth cookie to socket handshake
//       query: {
//         userId: authUser._id, // ✅ backend can identify this user
//       },
//     });

//     newSocket.connect();

//     set({ socket: newSocket });

//     newSocket.on("getOnlineUsers", (userIds) => {
//       set({ onlineUsers: userIds });
//     });
//   },

//   disconnectSocket: () => {
//     const { socket } = get();
//     if (socket?.connected) socket.disconnect();
//   },
// }));
