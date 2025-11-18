import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../contexts/SocketContext';

const ChatArea = ({ selectedChat, messages, onSendMessage, currentUser }) => {
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const socket = useSocket();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (socket && selectedChat) {
      const handleUserTyping = (data) => {
        if (data.senderId === getOtherParticipant()?._id) {
          setIsTyping(data.isTyping);
        }
      };

      socket.on('userTyping', handleUserTyping);

      return () => {
        socket.off('userTyping', handleUserTyping);
      };
    }
  }, [socket, selectedChat]);

  const getOtherParticipant = () => {
    if (!selectedChat) return null;
    return selectedChat.participants.find(p => p._id !== currentUser.id);
  };

  const handleSend = () => {
    if (newMessage.trim()) {
      onSendMessage(newMessage);
      setNewMessage('');
      
      // Send typing stop
      if (socket && selectedChat) {
        socket.emit('typing', {
          senderId: currentUser.id,
          receiverId: getOtherParticipant()._id,
          isTyping: false
        });
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    
    // Send typing indicator
    if (socket && selectedChat) {
      socket.emit('typing', {
        senderId: currentUser.id,
        receiverId: getOtherParticipant()._id,
        isTyping: e.target.value.length > 0
      });
    }
  };

  if (!selectedChat) {
    return (
      <div className="chat-area">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100%',
          color: '#757575',
          fontSize: '18px'
        }}>
          Select a chat to start messaging
        </div>
      </div>
    );
  }

  const otherParticipant = getOtherParticipant();

  return (
    <div className="chat-area">
      <div className="chat-header">
        <div className="chat-user-info">
          <div className="avatar">
            {otherParticipant?.avatar ? (
              <img src={otherParticipant.avatar} alt={otherParticipant.name} />
            ) : (
              <span>{otherParticipant?.name?.charAt(0).toUpperCase()}</span>
            )}
            {otherParticipant?.isOnline && <div className="online-indicator"></div>}
          </div>
          <div className="user-info">
            <h3>{otherParticipant?.name}</h3>
            <p>{otherParticipant?.isOnline ? 'Online' : 'Offline'}</p>
          </div>
        </div>
        <div className="chat-actions">
          <i className="fas fa-search"></i>
          <i className="fas fa-paperclip"></i>
          <i className="fas fa-ellipsis-v"></i>
        </div>
      </div>
      
      <div className="messages-container">
        {messages.map(message => (
          <div
            key={message._id}
            className={`message ${message.sender._id === currentUser.id ? 'sent' : 'received'}`}
          >
            <div className="message-text">{message.content}</div>
            <div className="message-time">
              {new Date(message.timestamp).toLocaleTimeString([], { 
                hour: '2-digit', minute: '2-digit' 
              })}
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="typing-indicator">
            {otherParticipant?.name} is typing...
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      <div className="message-input-container">
        <div className="input-actions">
          <i className="far fa-smile"></i>
          <i className="fas fa-paperclip"></i>
        </div>
        <input
          type="text"
          className="message-input"
          placeholder="Type a message"
          value={newMessage}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
        />
        <button className="send-button" onClick={handleSend}>
          <i className="fas fa-paper-plane"></i>
        </button>
      </div>
    </div>
  );
};

export default ChatArea;