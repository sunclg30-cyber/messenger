import React, { useState } from 'react';

const Sidebar = ({ 
  chats, 
  users, 
  selectedChat, 
  onSelectChat, 
  onCreateChat, 
  onLogout, 
  currentUser 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showUsers, setShowUsers] = useState(false);

  const filteredChats = chats.filter(chat =>
    chat.participants.some(p => 
      p._id !== currentUser.id && 
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getChatName = (chat) => {
    if (chat.isGroupChat) {
      return chat.groupName;
    }
    const otherParticipant = chat.participants.find(p => p._id !== currentUser.id);
    return otherParticipant?.name || 'Unknown User';
  };

  const getLastMessage = (chat) => {
    if (!chat.lastMessage) return 'No messages yet';
    return chat.lastMessage.content;
  };

  const getOtherParticipant = (chat) => {
    return chat.participants.find(p => p._id !== currentUser.id);
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="user-profile">
          <div className="avatar">
            {currentUser.avatar ? (
              <img src={currentUser.avatar} alt={currentUser.name} />
            ) : (
              <span>{currentUser.name.charAt(0).toUpperCase()}</span>
            )}
            <div className="online-indicator"></div>
          </div>
          <div className="user-info">
            <h3>{currentUser.name}</h3>
            <p>Online</p>
          </div>
        </div>
        <div className="sidebar-actions">
          <i className="fas fa-circle-notch"></i>
          <i 
            className="fas fa-comment-alt" 
            onClick={() => setShowUsers(!showUsers)}
            title="New Chat"
          ></i>
          <i className="fas fa-ellipsis-v" onClick={onLogout} title="Logout"></i>
        </div>
      </div>
      
      <div className="search-container">
        <div className="search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search or start new chat"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      
      <div className="chats-list">
        {showUsers ? (
          <>
            <div className="chat-item" style={{ padding: '10px 15px', background: '#f5f5f5' }}>
              <strong>Select a user to start chatting</strong>
            </div>
            {filteredUsers.map(user => (
              <div
                key={user._id}
                className="chat-item"
                onClick={() => {
                  onCreateChat(user._id);
                  setShowUsers(false);
                  setSearchTerm('');
                }}
              >
                <div className="avatar">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} />
                  ) : (
                    <span>{user.name.charAt(0).toUpperCase()}</span>
                  )}
                  {user.isOnline && <div className="online-indicator"></div>}
                </div>
                <div className="chat-info">
                  <div className="chat-header">
                    <div className="chat-name">{user.name}</div>
                  </div>
                  <div className="chat-preview">
                    <div className="chat-message">
                      {user.isOnline ? 'Online' : 'Offline'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </>
        ) : (
          filteredChats.map(chat => (
            <div
              key={chat._id}
              className={`chat-item ${selectedChat?._id === chat._id ? 'active' : ''}`}
              onClick={() => onSelectChat(chat)}
            >
              <div className="avatar">
                {getOtherParticipant(chat)?.avatar ? (
                  <img src={getOtherParticipant(chat).avatar} alt={getChatName(chat)} />
                ) : (
                  <span>{getChatName(chat).charAt(0).toUpperCase()}</span>
                )}
                {getOtherParticipant(chat)?.isOnline && <div className="online-indicator"></div>}
              </div>
              <div className="chat-info">
                <div className="chat-header">
                  <div className="chat-name">{getChatName(chat)}</div>
                  <div className="chat-time">
                    {chat.lastMessage 
                      ? new Date(chat.lastMessage.timestamp).toLocaleTimeString([], { 
                          hour: '2-digit', minute: '2-digit' 
                        })
                      : ''
                    }
                  </div>
                </div>
                <div className="chat-preview">
                  <div className="chat-message">{getLastMessage(chat)}</div>
                  {/* {chat.unreadCount > 0 && (
                    <div className="unread-count">{chat.unreadCount}</div>
                  )} */}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Sidebar;