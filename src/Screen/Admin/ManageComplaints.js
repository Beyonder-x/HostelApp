import React, { useState, useContext, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, TextInput, Modal } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Activity_Opacity } from '../../../utils/global';
import { ApiContext } from '../../Context/Context';

export default function ManageComplaints() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const {
    complaints,
    fetchComplaints,
    resolveComplaint,
    isLoading,
    error,
    clearError
  } = useContext(ApiContext);

  const [filter, setFilter] = useState('All'); // All, Pending, Resolved
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [showResolveModal, setShowResolveModal] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      fetchComplaints();
    }, [])
  );

  useEffect(() => {
    fetchComplaints();
  }, []);

  const filteredComplaints = filter === 'All' 
    ? complaints 
    : complaints.filter(c => c.status === filter);

  const handleResolve = async () => {
    if (!selectedComplaint) return;

    try {
      await resolveComplaint(selectedComplaint.id, responseText.trim());
      Alert.alert('Success', 'Complaint resolved successfully!');
      setShowResolveModal(false);
      setSelectedComplaint(null);
      setResponseText('');
      fetchComplaints();
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to resolve complaint');
    }
  };

  const openResolveModal = (complaint) => {
    setSelectedComplaint(complaint);
    setResponseText(complaint.admin_response || '');
    setShowResolveModal(true);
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

  const pendingCount = complaints.filter(c => c.status === 'Pending').length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;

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
              Manage Complaints
            </Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Stats */}
          <View className="flex-row justify-between">
            <View className="flex-1 mr-2 p-3 rounded-xl" style={{ backgroundColor: colors.background_paper }}>
              <Text className="text-xs font-p_reg mb-1" style={{ color: colors.text_secondary }}>
                Total
              </Text>
              <Text className="text-xl font-p_bold" style={{ color: colors.text_primary }}>
                {complaints.length}
              </Text>
            </View>
            <View className="flex-1 mx-1 p-3 rounded-xl" style={{ backgroundColor: colors.background_paper }}>
              <Text className="text-xs font-p_reg mb-1" style={{ color: colors.text_secondary }}>
                Pending
              </Text>
              <Text className="text-xl font-p_bold" style={{ color: colors.error_main }}>
                {pendingCount}
              </Text>
            </View>
            <View className="flex-1 ml-2 p-3 rounded-xl" style={{ backgroundColor: colors.background_paper }}>
              <Text className="text-xs font-p_reg mb-1" style={{ color: colors.text_secondary }}>
                Resolved
              </Text>
              <Text className="text-xl font-p_bold" style={{ color: '#10b981' }}>
                {resolvedCount}
              </Text>
            </View>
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

        {/* Filter Buttons */}
        <View className="px-4 mt-4 mb-4">
          <View className="flex-row">
            <TouchableOpacity
              className="flex-1 mr-2 p-3 rounded-xl items-center"
              style={{ 
                backgroundColor: filter === 'All' ? colors.primary_main : colors.background_paper
              }}
              activeOpacity={Activity_Opacity}
              onPress={() => setFilter('All')}
            >
              <Text 
                className="text-sm font-p_med"
                style={{ 
                  color: filter === 'All' ? colors.text_temp : colors.text_primary
                }}
              >
                All
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 mx-1 p-3 rounded-xl items-center"
              style={{ 
                backgroundColor: filter === 'Pending' ? colors.error_main : colors.background_paper
              }}
              activeOpacity={Activity_Opacity}
              onPress={() => setFilter('Pending')}
            >
              <Text 
                className="text-sm font-p_med"
                style={{ 
                  color: filter === 'Pending' ? colors.text_temp : colors.text_primary
                }}
              >
                Pending
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 ml-2 p-3 rounded-xl items-center"
              style={{ 
                backgroundColor: filter === 'Resolved' ? '#10b981' : colors.background_paper
              }}
              activeOpacity={Activity_Opacity}
              onPress={() => setFilter('Resolved')}
            >
              <Text 
                className="text-sm font-p_med"
                style={{ 
                  color: filter === 'Resolved' ? colors.text_temp : colors.text_primary
                }}
              >
                Resolved
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Complaints List */}
        <View className="px-4 mb-6">
          {isLoading && complaints.length === 0 ? (
            <View className="items-center py-8">
              <Icon name="hourglass-empty" size={32} color={colors.text_secondary} />
              <Text className="text-sm font-p_med mt-2" style={{ color: colors.text_secondary }}>
                Loading complaints...
              </Text>
            </View>
          ) : filteredComplaints.length > 0 ? (
            filteredComplaints.map((complaint) => (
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
                  <View className="flex-1">
                    <Text className="text-sm font-p_bold mb-1" style={{ color: colors.text_primary }}>
                      {complaint.subject}
                    </Text>
                    <Text className="text-xs font-p_reg" style={{ color: colors.text_secondary }}>
                      {complaint.student_name} (Reg: {complaint.register_no})
                    </Text>
                  </View>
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

                <Text className="text-xs font-p_reg mb-3" style={{ color: colors.text_secondary }}>
                  {complaint.description}
                </Text>

                <Text className="text-xs font-p_reg mb-3" style={{ color: colors.text_secondary }}>
                  Submitted: {formatDate(complaint.created_at)}
                </Text>

                {complaint.admin_response && (
                  <View 
                    className="mb-3 p-3 rounded-xl"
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

                {complaint.status === 'Pending' && (
                  <TouchableOpacity
                    className="p-3 rounded-xl items-center mt-2"
                    style={{ backgroundColor: colors.primary_main }}
                    activeOpacity={Activity_Opacity}
                    onPress={() => openResolveModal(complaint)}
                  >
                    <Text className="text-sm font-p_bold" style={{ color: colors.text_temp }}>
                      Resolve Complaint
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ))
          ) : (
            <View className="items-center py-8">
              <Icon name="inbox" size={48} color={colors.text_secondary} />
              <Text className="text-sm font-p_med mt-4" style={{ color: colors.text_secondary }}>
                No {filter === 'All' ? '' : filter.toLowerCase()} complaints found
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Resolve Modal */}
      <Modal
        visible={showResolveModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowResolveModal(false)}
      >
        <View className="flex-1 justify-end" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View 
            className="rounded-t-3xl p-6"
            style={{ 
              backgroundColor: colors.background_paper,
              maxHeight: '80%'
            }}
          >
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-p_bold" style={{ color: colors.text_primary }}>
                Resolve Complaint
              </Text>
              <TouchableOpacity
                onPress={() => setShowResolveModal(false)}
                activeOpacity={Activity_Opacity}
              >
                <Icon name="close" size={24} color={colors.text_secondary} />
              </TouchableOpacity>
            </View>

            {selectedComplaint && (
              <>
                <Text className="text-sm font-p_bold mb-1" style={{ color: colors.text_primary }}>
                  Subject: {selectedComplaint.subject}
                </Text>
                <Text className="text-xs font-p_reg mb-4" style={{ color: colors.text_secondary }}>
                  From: {selectedComplaint.student_name}
                </Text>

                <Text className="text-sm font-p_bold mb-2" style={{ color: colors.text_primary }}>
                  Admin Response (Optional)
                </Text>
                <TextInput
                  className="p-3 rounded-xl border mb-4"
                  style={{ 
                    backgroundColor: colors.background_default,
                    borderColor: colors.text_secondary + '30',
                    color: colors.text_primary,
                    fontFamily: 'Poppins-Regular',
                    minHeight: 100,
                    textAlignVertical: 'top'
                  }}
                  placeholder="Enter your response..."
                  placeholderTextColor={colors.text_secondary}
                  value={responseText}
                  onChangeText={setResponseText}
                  multiline
                  numberOfLines={4}
                />

                <TouchableOpacity
                  className="p-4 rounded-xl items-center"
                  style={{ backgroundColor: colors.primary_main }}
                  activeOpacity={Activity_Opacity}
                  onPress={handleResolve}
                  disabled={isLoading}
                >
                  <Text className="text-base font-p_bold" style={{ color: colors.text_temp }}>
                    {isLoading ? 'Resolving...' : 'Mark as Resolved'}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

