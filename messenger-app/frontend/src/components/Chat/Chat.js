import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './Sidebar';
import ChatArea from './ChatArea';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import axios from 'axios';

const Chat = () => {
  const [chats, setChats] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const { user, logout } = useAuth();
  const socket = useSocket();

  useEffect(() => {
    fetchChats();
    fetchUsers();
  }, []);

  useEffect(() => {
    if (socket && user) {
      socket.emit('join', user.id);
      socket.emit('userOnline', user.id);

      socket.on('receiveMessage', (message) => {
        if (selectedChat && message.chat === selectedChat._id) {
          setMessages(prev => [...prev, message]);
        }
        
        // Update chats list with new message
        setChats(prev => prev.map(chat => 
          chat._id === message.chat 
            ? { ...chat, lastMessage: message }
            : chat
        ));
      });

      socket.on('userStatus', (data) => {
        setUsers(prev => prev.map(u => 
          u._id === data.userId ? { ...u, isOnline: data.isOnline } : u
        ));
        
        setChats(prev => prev.map(chat => ({
          ...chat,
          participants: chat.participants.map(p => 
            p._id === data.userId ? { ...p, isOnline: data.isOnline } : p
          )
        })));
      });

      return () => {
        socket.off('receiveMessage');
        socket.off('userStatus');
      };
    }
  }, [socket, selectedChat, user]);

  const fetchChats = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/chats');
      setChats(response.data);
    } catch (error) {
      console.error('Error fetching chats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSelectChat = async (chat) => {
    setSelectedChat(chat);
    
    try {
      const response = await axios.get(`http://localhost:5000/api/chats/${chat._id}/messages`);
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleCreateChat = async (participantId) => {
    try {
      const response = await axios.post('http://localhost:5000/api/chats', {
        participantId
      });
      
      const newChat = response.data;
      setChats(prev => [newChat, ...prev]);
      setSelectedChat(newChat);
      setMessages([]);
    } catch (error) {
      console.error('Error creating chat:', error);
    }
  };

  const handleSendMessage = async (content) => {
    if (!selectedChat || !content.trim()) return;

    const messageData = {
      chatId: selectedChat._id,
      content: content.trim(),
      receiverId: selectedChat.participants.find(p => p._id !== user.id)._id
    };

    if (socket) {
      socket.emit('sendMessage', {
        ...messageData,
        senderId: user.id
      });
    }

    // Optimistically add message
    const tempMessage = {
      _id: Date.now().toString(),
      sender: { _id: user.id, name: user.name, avatar: user.avatar },
      content: content.trim(),
      timestamp: new Date(),
      isRead: false
    };

    setMessages(prev => [...prev, tempMessage]);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="app-container">
      <Sidebar
        chats={chats}
        users={users}
        selectedChat={selectedChat}
        onSelectChat={handleSelectChat}
        onCreateChat={handleCreateChat}
        onLogout={logout}
        currentUser={user}
      />
      <ChatArea
        selectedChat={selectedChat}
        messages={messages}
        onSendMessage={handleSendMessage}
        currentUser={user}
      />
    </div>
  );
};

export default Chat;