import React, { useState, useContext, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { Activity_Opacity } from '../../../utils/global';
import { ApiContext } from '../../Context/Context';

export default function Complaints() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const {
    studentData,
    submitComplaint,
    myComplaints,
    fetchMyComplaints,
    isLoading,
    error,
    clearError
  } = useContext(ApiContext);

  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (studentData?.id) {
      fetchMyComplaints(studentData.id);
    }
  }, [studentData?.id]);

  const handleSubmit = async () => {
    if (!subject.trim()) {
      Alert.alert('Error', 'Please enter a subject');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }

    try {
      await submitComplaint(studentData.id, subject.trim(), description.trim());
      Alert.alert('Success', 'Complaint submitted successfully!', [
        {
          text: 'OK',
          onPress: () => {
            setSubject('');
            setDescription('');
            fetchMyComplaints(studentData.id);
          }
        }
      ]);
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to submit complaint');
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background_default }}>
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        {/* Header */}
        <View 
          className="px-4 pt-4 pb-6" 
          style={{ backgroundColor: colors.primary_main }}
        >
          <View className="flex-row items-center justify-between mb-4">
            <TouchableOpacity 
              onPress={() => navigation.goBack()}
              activeOpacity={Activity_Opacity}
            >
              <Icon name="arrow-back" size={24} color={colors.text_temp} />
            </TouchableOpacity>
            <Text className="text-lg font-p_bold" style={{ color: colors.text_temp }}>
              Submit Complaint
            </Text>
            <View style={{ width: 24 }} />
          </View>
        </View>

        {/* Error Display */}
        {error && (
          <View className="mx-4 mt-4 p-4 rounded-xl border border-red-200" style={{ backgroundColor: '#fee2e2' }}>
            <View className="flex-row justify-between items-start">
              <View className="flex-1">
                <Text className="text-sm font-p_semi" style={{ color: '#dc2626' }}>
                  {error}
                </Text>
              </View>
              <TouchableOpacity onPress={clearError}>
                <Icon name="close" size={20} color="#dc2626" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Complaint Form */}
        <View className="px-4 mt-4">
          <View 
            className="p-4 rounded-2xl mb-4" 
            style={{ backgroundColor: colors.background_paper }}
          >
            <Text className="text-base font-p_bold mb-2" style={{ color: colors.text_primary }}>
              Subject *
            </Text>
            <TextInput
              className="p-3 rounded-xl border"
              style={{ 
                backgroundColor: colors.background_default,
                borderColor: colors.text_secondary + '30',
                color: colors.text_primary,
                fontFamily: 'Poppins-Regular'
              }}
              placeholder="Enter complaint subject"
              placeholderTextColor={colors.text_secondary}
              value={subject}
              onChangeText={setSubject}
              maxLength={100}
            />

            <Text className="text-base font-p_bold mb-2 mt-4" style={{ color: colors.text_primary }}>
              Description *
            </Text>
            <TextInput
              className="p-3 rounded-xl border"
              style={{ 
                backgroundColor: colors.background_default,
                borderColor: colors.text_secondary + '30',
                color: colors.text_primary,
                fontFamily: 'Poppins-Regular',
                minHeight: 120,
                textAlignVertical: 'top'
              }}
              placeholder="Describe your complaint in detail..."
              placeholderTextColor={colors.text_secondary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              maxLength={500}
            />

            <TouchableOpacity
              className="mt-4 p-4 rounded-xl items-center"
              style={{ backgroundColor: colors.primary_main }}
              activeOpacity={Activity_Opacity}
              onPress={handleSubmit}
              disabled={isLoading}
            >
              <Text className="text-base font-p_bold" style={{ color: colors.text_temp }}>
                {isLoading ? 'Submitting...' : 'Submit Complaint'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* My Complaints */}
          <View className="mb-6">
            <Text className="text-base font-p_bold mb-3" style={{ color: colors.text_primary }}>
              My Complaints ({myComplaints.length})
            </Text>

            {myComplaints.length > 0 ? (
              myComplaints.map((complaint) => (
                <View
                  key={complaint.id}
                  className="p-4 rounded-2xl mb-3"
                  style={{ 
                    backgroundColor: colors.background_paper,
                    borderLeftWidth: 4,
                    borderLeftColor: complaint.status === 'Resolved' 
                      ? '#10b981' 
                      : colors.primary_main
                  }}
                >
                  <View className="flex-row justify-between items-start mb-2">
                    <Text className="text-sm font-p_bold flex-1" style={{ color: colors.text_primary }}>
                      {complaint.subject}
                    </Text>
                    <View 
                      className="px-2 py-1 rounded-full ml-2"
                      style={{ 
                        backgroundColor: complaint.status === 'Resolved' 
                          ? '#10b981' + '20' 
                          : colors.primary_main + '20'
                      }}
                    >
                      <Text 
                        className="text-xs font-p_med"
                        style={{ 
                          color: complaint.status === 'Resolved' 
                            ? '#10b981' 
                            : colors.primary_main
                        }}
                      >
                        {complaint.status}
                      </Text>
                    </View>
                  </View>

                  <Text className="text-xs font-p_reg mb-2" style={{ color: colors.text_secondary }}>
                    {complaint.description}
                  </Text>

                  <Text className="text-xs font-p_reg mb-1" style={{ color: colors.text_secondary }}>
                    Submitted: {formatDate(complaint.created_at)}
                  </Text>

                  {complaint.admin_response && (
                    <View 
                      className="mt-2 p-3 rounded-xl"
                      style={{ backgroundColor: colors.primary_main + '10' }}
                    >
                      <Text className="text-xs font-p_bold mb-1" style={{ color: colors.primary_main }}>
                        Admin Response:
                      </Text>
                      <Text className="text-xs font-p_reg" style={{ color: colors.text_primary }}>
                        {complaint.admin_response}
                      </Text>
                    </View>
                  )}
                </View>
              ))
            ) : (
              <View className="items-center py-8">
                <Icon name="inbox" size={48} color={colors.text_secondary} />
                <Text className="text-sm font-p_med mt-4" style={{ color: colors.text_secondary }}>
                  No complaints submitted yet
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

