import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import axios from 'axios';

const API_URL = 'http://localhost:5000'; // Your backend URL
const socket = io(API_URL);

function App() {
    const [users, setUsers] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        axios.get(`${API_URL}/api/users`).then(res => {
            setUsers(res.data);
            setCurrentUser(res.data[0]); // Default to first user
        });

        socket.on('new_notification', (notification) => {
            if (notification.recipient === currentUser._id) {
                setNotifications(prev => [notification, ...prev]);
            }
        });

        return () => socket.disconnect();
    }, [currentUser]);

    useEffect(() => {
        if (currentUser) {
            axios.get(`${API_URL}/api/notifications/${currentUser._id}`)
                .then(res => setNotifications(res.data));
        }
    }, [currentUser]);


    const handleFollow = (userIdToFollow) => {
        axios.post(`${API_URL}/api/users/${userIdToFollow}/follow`, { followerId: currentUser._id });
    };

    const handleCreateContent = (type) => {
        axios.post(`${API_URL}/api/content`, { authorId: currentUser._id, type, title: `New ${type} post` });
    };

    return (
        <div style={{ padding: '20px' }}>
            <h1>Insyd Notification POC</h1>
            <div>
                <strong>Current User:</strong>
                <select onChange={e => setCurrentUser(users.find(u => u._id === e.target.value))} value={currentUser?._id}>
                    {users.map(user => <option key={user._id} value={user._id}>{user.name}</option>)}
                </select>
            </div>

            <div style={{ display: 'flex', marginTop: '20px' }}>
                <div style={{ marginRight: '50px' }}>
                    <h2>Actions</h2>
                    <div>
                        <h3>Users to Follow</h3>
                        {users.filter(u => u._id !== currentUser?._id).map(user => (
                            <div key={user._id}>
                                {user.name} <button onClick={() => handleFollow(user._id)}>Follow</button>
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: '20px' }}>
                        <h3>Create Content</h3>
                        <button onClick={() => handleCreateContent('blog')}>Create Blog Post</button>
                        <button onClick={() => handleCreateContent('job')}>Create Job Posting</button>
                    </div>
                </div>

                <div>
                    <h2>Notifications</h2>
                    <ul>
                        {notifications.map(notif => (
                            <li key={notif._id}>
                                {notif.type === 'follow' && `${notif.sender.name} started following you.`}
                                {notif.type === 'new_content' && `${notif.sender.name} posted a new ${notif.content.title}.`}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

export default App;