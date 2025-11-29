import React, { useContext } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { ApiContext } from '../Context/Context';
import Home from '../Screen/Student/Home';
import Dashboard from '../Screen/Admin/Dashboard';
import WatchmanDashboard from '../Screen/Watchman/Dashboard';

const Parent = () => {
  const { 
    isAdminLoggedIn, 
    isWatchmanLoggedIn,
    isStudentLoggedIn,
    isLoading 
  } = useContext(ApiContext);

  if (isLoading) {
    return <ActivityIndicator />;
  }

  if (isAdminLoggedIn) {
    return <Dashboard />;
  }

  if (isWatchmanLoggedIn) {
    return <WatchmanDashboard />;
  }

  if (isStudentLoggedIn) {
    return <Home />;
  }

  return null;
};

export default Parent;