import React, { useContext, useEffect, useMemo } from 'react';
import { View, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Activity_Opacity } from '../../../utils/global';
import { ApiContext } from '../../Context/Context';

const buildLogSnapshots = (logs = []) => {
  const processed = [];

  logs.forEach(log => {
    if (log.entry_time) {
      processed.push({
        id: `${log.id}_entry`,
        name: log.name,
        register_no: log.register_no,
        type: 'Entry',
        time: log.entry_time,
        status: log.entry_status,
      });
    }

    if (log.exit_time) {
      processed.push({
        id: `${log.id}_exit`,
        name: log.name,
        register_no: log.register_no,
        type: 'Exit',
        time: log.exit_time,
        status: log.exit_status,
      });
    }
  });

  return processed.sort((a, b) => new Date(b.time) - new Date(a.time));
};

export default function WatchmanDashboard() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const {
    watchmanData,
    watchmanLogout,
    logs,
    fetchLogs,
    students,
    fetchStudents,
    isLoading,
  } = useContext(ApiContext);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        await Promise.all([fetchLogs(), fetchStudents()]);
      } catch (err) {
        console.log('Watchman dashboard load error:', err?.message);
      }
    };

    bootstrap();
  }, []);

  const processedLogs = useMemo(() => buildLogSnapshots(logs), [logs]);
  const todayLogs = useMemo(() => {
    const today = new Date().toDateString();
    return processedLogs.filter(log => new Date(log.time).toDateString() === today);
  }, [processedLogs]);

  const todayEntries = todayLogs.filter(log => log.type === 'Entry').length;
  const todayExits = todayLogs.filter(log => log.type === 'Exit').length;
  const recentLogs = processedLogs.slice(0, 5);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Do you want to logout from the watchman account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await watchmanLogout();
            } catch (err) {
              Alert.alert('Logout Failed', err?.message || 'Unable to logout');
            }
          },
        },
      ],
    );
  };

  const todayLabel = useMemo(() => (
    new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  ), []);

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background_default }}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary_main} />
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <View className="pb-9 px-4" style={{ backgroundColor: colors.primary_main }}>
          <View className="flex-row justify-between items-center pt-4 mb-5">
            <View>
              <Text className="text-xs font-p_med uppercase opacity-80" style={{ color: colors.text_temp }}>
                Watchman Portal
              </Text>
              <Text className="text-xl font-p_bold" style={{ color: colors.text_temp }}>
                {watchmanData?.name || 'Welcome'}
              </Text>
            </View>
            <TouchableOpacity onPress={handleLogout} activeOpacity={Activity_Opacity}>
              <Icon name="logout" size={24} color={colors.text_temp} />
            </TouchableOpacity>
          </View>

          <Text className="text-base font-p_med mb-5" style={{ color: colors.text_temp }}>
            Daily Overview
          </Text>

          <View className="flex-row justify-between">
            <View className="w-[48%] p-4 rounded-2xl shadow-sm" style={{ backgroundColor: colors.background_paper }}>
              <Icon name="calendar-today" size={24} color={colors.primary_main} />
              <Text className="text-lg font-p_bold mt-2" style={{ color: colors.text_primary }}>
                {todayLabel}
              </Text>
              <Text className="text-xs font-p_reg" style={{ color: colors.text_secondary }}>Today</Text>
            </View>

            <View className="w-[48%] p-4 rounded-2xl shadow-sm" style={{ backgroundColor: colors.background_paper }}>
              <Icon name="groups" size={24} color={colors.primary_main} />
              <Text className="text-lg font-p_bold mt-2" style={{ color: colors.text_primary }}>
                {students.length}
              </Text>
              <Text className="text-xs font-p_reg" style={{ color: colors.text_secondary }}>Total Students</Text>
            </View>
          </View>
        </View>

        <View className="px-4 pt-6 rounded-t-3xl -mt-5" style={{ backgroundColor: colors.background_default }}>
          <View className="flex-row justify-between mb-6">
            <View className="w-[48%] p-4 rounded-2xl shadow-sm" style={{ backgroundColor: colors.background_paper }}>
              <Icon name="login" size={24} color={colors.primary_main} />
              <Text className="text-lg font-p_bold mt-2" style={{ color: colors.text_primary }}>
                {todayEntries}
              </Text>
              <Text className="text-xs font-p_reg" style={{ color: colors.text_secondary }}>Today's Entries</Text>
            </View>
            <View className="w-[48%] p-4 rounded-2xl shadow-sm" style={{ backgroundColor: colors.background_paper }}>
              <Icon name="logout" size={24} color={colors.error_main} />
              <Text className="text-lg font-p_bold mt-2" style={{ color: colors.text_primary }}>
                {todayExits}
              </Text>
              <Text className="text-xs font-p_reg" style={{ color: colors.text_secondary }}>Today's Exits</Text>
            </View>
          </View>

          <Text className="text-base font-p_semi mb-3" style={{ color: colors.text_primary }}>
            Quick Actions
          </Text>
          <View className="flex-row justify-between mb-6">
            <TouchableOpacity
              className="w-[48%] items-center py-4 rounded-2xl shadow-sm"
              style={{ backgroundColor: colors.background_paper }}
              activeOpacity={Activity_Opacity}
              onPress={() => navigation.navigate('RecordEntryExit')}
            >
              <Icon name="playlist-add" size={28} color={colors.primary_main} />
              <Text className="text-xs mt-2 font-p_med text-center" style={{ color: colors.text_primary }}>
                Record Entry / Exit
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="w-[48%] items-center py-4 rounded-2xl shadow-sm"
              style={{ backgroundColor: colors.background_paper }}
              activeOpacity={Activity_Opacity}
              onPress={() => navigation.navigate('ManageLogs')}
            >
              <Icon name="assignment" size={28} color={colors.primary_main} />
              <Text className="text-xs mt-2 font-p_med text-center" style={{ color: colors.text_primary }}>
                Manage Logs
              </Text>
            </TouchableOpacity>
          </View>

          <View className="mb-6">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-base font-p_semi" style={{ color: colors.text_primary }}>
                Recent Movements
              </Text>
              <TouchableOpacity
                activeOpacity={Activity_Opacity}
                onPress={() => navigation.navigate('ManageLogs')}
              >
                <Text className="text-sm font-p_med" style={{ color: colors.primary_main }}>
                  View All
                </Text>
              </TouchableOpacity>
            </View>

            <View className="rounded-2xl p-4" style={{ backgroundColor: colors.background_paper }}>
              {recentLogs.length ? (
                recentLogs.map(log => (
                  <View
                    key={log.id}
                    className="flex-row justify-between items-center py-3 border-b border-gray-100"
                  >
                    <View>
                      <Text className="text-sm font-p_semi" style={{ color: colors.text_primary }}>
                        {log.name}
                      </Text>
                      <Text className="text-xs font-p_reg" style={{ color: colors.text_secondary }}>
                        #{log.register_no} • {log.type} • {new Date(log.time).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                        })}
                      </Text>
                    </View>
                    <Icon
                      name={log.type === 'Entry' ? 'login' : 'logout'}
                      size={20}
                      color={log.type === 'Entry' ? colors.primary_main : colors.error_main}
                    />
                  </View>
                ))
              ) : (
                <View className="items-center py-6">
                  <Icon name="event-note" size={32} color={colors.text_secondary} />
                  <Text className="text-sm font-p_med mt-2" style={{ color: colors.text_secondary }}>
                    {isLoading ? 'Loading logs...' : 'No recent movements yet'}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

