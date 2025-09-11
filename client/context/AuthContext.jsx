import { createContext, useEffect,useState ,useContext} from "react";
import axios from '../src/lib/axiosConfig'
import toast from "react-hot-toast";
import io from "socket.io-client";
import { useNavigate } from "react-router-dom";
import { useCallback } from "react";

export const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL 

    const[token,setToken] = useState(localStorage.getItem("token"));
    const[authUser,setAuthUser] = useState(null);
    const[onlineUsers,setOnlineUsers] = useState([]);
    const[socket,setSocket] = useState(null);
    // Check if user is authenticated and if so,set the  user and connect the sockt
    useEffect (()=>{
        const token = localStorage.getItem("token");
         console.log("Startup: token =", token);
        if(token){
            // axios.defaults.headers.common["token"] = token;
            checkAuth();
        }
    },[])

    const checkAuth = async ()=>{
        try{
            const{data} = await axios.get('/api/auth/check');
            if(data.success){
                setAuthUser(data.user);
                connectSocket(data.user);
            }
        }catch(error){
            console.log("error here")
            toast.error(error.message)
        }
    }

    // Login function to handle user authenticaton and socket connection
    const login = async (state,credentials) => {
        try{
            const{data} = await axios.post(`/api/auth/${state}`,credentials);
            if(data.success){
                setAuthUser(data.user);
                connectSocket(data.user);
                // axios.defaults.headers.common["token"] = data.token;
                setToken(data.token);
                localStorage.setItem("token",data.token);
                toast.success(data.message)
            }else{
                console.log("sirf data me error")
                toast.error(data.message)
            }
        }catch(error){
            console.log("network error hai")
            toast.error(error.message)
        }
    }

    // logout function to handle user logout and socket disconnection
    const logout = async()=>{
        localStorage.removeItem("token");
        setToken(null);
        setAuthUser(null)
        setOnlineUsers([]);
        // axios.defaults.headers.common["token"] = null;
        toast.success("logged out successfully")
        socket.disconnect();

    }

    // update profile function to handle user profile updates

    const updateProfile = async(body)=>{
        try{
            const{data} = await axios.put('/api/auth/update-profile',body);
            if(data.success){
                setAuthUser(data.user);
                toast.success("profile updated successfully")
            }
        }catch(error){
            toast.error(error.message)
        }
    }


    // Connect socket function to handle socket connection and online users updates
    const connectSocket = async (userData)=>{
        if(!userData|| socket?.connected) return ;
        try{
            const newSocket = io.connect(backendUrl,{
                query:{
                    userId :userData._id
                }
            });
            newSocket.connect();
            setSocket(newSocket);
            newSocket.on("getOnlineUsers",(userIds)=>{
                setOnlineUsers(userIds);
            })
        }catch(error){

        }
    }


    const value = {
        token,
        onlineUsers,
        authUser,
        socket,
        login,
        logout,
        updateProfile,
    }
    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuthContext(){
    return useContext(AuthContext);
}