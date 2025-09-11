import {
  createContext,
  //   useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { AuthContext } from "./AuthContext";
import toast from "react-hot-toast";
import axios from "../src/lib/axiosConfig";
import { useAsyncError } from "react-router-dom";

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [unseenMessages, setUnseenMessages] = useState({});
  const { socket } = useContext(AuthContext);

  const { authUser } = useContext(AuthContext);

  useEffect(() => {
    if (authUser) {
      getUsers();
    }
  }, [authUser]);

  // function to get all users for sidebar

  const getUsers = async () => {
    try {
      const response = await axios.get("/api/messages/users");
      //   console.log(response, "inside function of getusers");
      if (response.data.success) {
        setUsers(response.data.users);
        setUnseenMessages(response.data.unseenMessages);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // function to get all messages for selected user
  const getMessages = async (userId) => {
    try {
      const { data } = await axios(`/api/messages/${userId}`);
      if (data.success) {
        setMessages(data.messages);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

//  useState(() => {
//     getMessages();
//   }, [messages]); 
  // function to send messages to selected user
  const sendMessage = async (messageData) => {
    try {
      const { data } = await axios.post(
        `api/messages/send/${selectedUser._id}`,
        messageData
      );
      if (data.success) {
        setMessages((previousMessages) => [
          ...previousMessages,
          data.newMessage,
        ]);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };


  const handleNewMessage = (newMessage) => {
  if (selectedUser && newMessage.senderId === selectedUser._id) {
    newMessage.seen = true;
    setMessages((previousMessages) => [...previousMessages, newMessage]);
    axios.put(`api/messages/mark/${newMessage._id}`);
  } else {
    setUnseenMessages((previousUnseenMessages) => ({
      ...previousUnseenMessages,
      [newMessage.senderId]: previousUnseenMessages[newMessage.senderId]
        ? previousUnseenMessages[newMessage.senderId] + 1
        : 1,
    }));
  }
};


  // function to subscribe to messagess for selected user
  const subscribeToMessages = async () => {
    if (!socket) {
      return;
    }
    socket.on("newMessage", handleNewMessage);
  };

  // function to unsubscribe from messagess for selected user
  const unsubscribeToMessages = async () => {
    if (socket) socket.off("newMessage",handleNewMessage);
  };

  useEffect(() => {
    subscribeToMessages();
    return () => unsubscribeToMessages();
  }, [socket, selectedUser]);

  // get users
  useEffect(() => {
    const fetchUsers = async () => {
      if (!authUser) return;
      await getUsers();
      console.log("getuser useEffect called");

      // Wait 2 seconds to check users sta
    };

    fetchUsers();
  }, [authUser]); // 👈 Empty dependency array: run only once on mount

  const value = {
    messages,
    users,
    selectedUser,
    getUsers,
    sendMessage,
    getMessages,
    subscribeToMessages,
    unsubscribeToMessages,
    setSelectedUser,
    setUnseenMessages,
    unseenMessages,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export function usechatContext() {
  return useContext(ChatContext);
}
