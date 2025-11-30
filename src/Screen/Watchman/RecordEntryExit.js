import React, { useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { View, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ApiContext } from '../../Context/Context';
import { Activity_Opacity } from '../../../utils/global';

const MOVEMENT_TYPES = [
  { key: 'Entry', icon: 'login' },
  { key: 'Exit', icon: 'logout' },
];

const STATUS_OPTIONS = ['On Time', 'Late', 'Manual Entry'];

export default function RecordEntryExit() {
  const { colors } = useTheme();
  const {
    students,
    fetchStudents,
    recordStudentMovement,
    isLoading,
    error,
    clearError,
  } = useContext(ApiContext);

  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [movementType, setMovementType] = useState('Entry');
  const [status, setStatus] = useState(STATUS_OPTIONS[0]);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (!students.length) {
      fetchStudents().catch(err => console.log('Unable to fetch students', err?.message));
    }
  }, [students.length, fetchStudents]);

  const getStudentIdentifier = useCallback(
    student => student?.id ?? student?.student_id ?? student?.register_no,
    [],
  );

  const filteredStudents = useMemo(() => {
    if (!search.trim()) return students;
    const query = search.toLowerCase();
    return students.filter(student => {
      const name = student?.name?.toLowerCase() || '';
      const reg = student?.register_no?.toString().toLowerCase() || '';
      const room = student?.room?.toString().toLowerCase() || '';
      return name.includes(query) || reg.includes(query) || room.includes(query);
    });
  }, [students, search]);

  const formatTag = student => `#${student.register_no || 'N/A'} • Room ${student.room || '-'}`;

  const handleSubmit = useCallback(async () => {
    if (!selectedStudent) {
      Alert.alert('Select Student', 'Please pick a student to record the movement.');
      return;
    }

    // Validate movement type against current status
    const currentStatus = selectedStudent.current_status;
    if ((movementType === 'Entry' && currentStatus === 'IN_HOSTEL') ||
        (movementType === 'Exit' && currentStatus === 'OUTSIDE')) {
      Alert.alert(
        'Invalid Movement', 
        `Student is already ${currentStatus === 'IN_HOSTEL' ? 'in hostel' : 'outside'}. Cannot record ${movementType.toLowerCase()}.`
      );
      return;
    }

    try {
      const payload = {
        studentId: selectedStudent.student_id ?? selectedStudent.id ?? selectedStudent.register_no,
        type: movementType,
        status,
        remarks: remarks.trim(),
      };

      const response = await recordStudentMovement(payload);
      if (response?.status === 'success') {
        Alert.alert('Success', `${movementType} recorded for ${selectedStudent.name}`);
        setRemarks('');
        setSelectedStudent(null);
        setSearch('');
        // Refresh students to get updated status
        await fetchStudents();
      } else {
        Alert.alert('Update Failed', response?.message || 'Unable to record movement.');
      }
    } catch (err) {
      Alert.alert('Update Failed', err?.response?.data?.message || err?.message || 'Unknown error');
    }
  }, [selectedStudent, movementType, status, remarks, recordStudentMovement, fetchStudents]);

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background_default }}>
      <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-xl font-p_bold" style={{ color: colors.text_primary }}>
              Record Entry / Exit
            </Text>
            <Text className="text-xs font-p_reg mt-1" style={{ color: colors.text_secondary }}>
              Select a student and submit the latest movement
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={Activity_Opacity}
            onPress={() => fetchStudents()}
            className="w-10 h-10 rounded-full items-center justify-center"
            style={{ backgroundColor: colors.background_paper }}
            disabled={isLoading}
          >
            <Icon
              name="refresh"
              size={20}
              color={isLoading ? colors.text_disabled : colors.primary_main}
            />
          </TouchableOpacity>
        </View>

        {error && (
          <View className="mb-4 p-4 rounded-2xl border" style={{ borderColor: colors.error_main }}>
            <View className="flex-row justify-between">
              <View className="flex-row items-center flex-1 pr-4">
                <Icon name="warning" size={18} color={colors.error_main} />
                <Text className="text-xs font-p_med ml-2" style={{ color: colors.error_main }}>
                  {error}
                </Text>
              </View>
              <TouchableOpacity onPress={clearError}>
                <Icon name="close" size={18} color={colors.error_main} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View
          className="flex-row items-center px-4 rounded-2xl mb-5"
          style={{ backgroundColor: colors.background_paper }}
        >
          <Icon name="search" size={20} color={colors.text_secondary} />
          <TextInput
            placeholder="Search by name, register number or room..."
            placeholderTextColor={colors.text_secondary}
            value={search}
            onChangeText={setSearch}
            className="flex-1 ml-3 text-base font-p_reg"
            style={{ color: colors.text_primary }}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Icon name="clear" size={20} color={colors.text_secondary} />
            </TouchableOpacity>
          )}
        </View>

        <Text className="text-sm font-p_semi mb-3" style={{ color: colors.text_primary }}>
          Students ({filteredStudents.length})
        </Text>

        <View className="mb-6">
          {filteredStudents.length === 0 ? (
            <View className="items-center py-6 rounded-2xl" style={{ backgroundColor: colors.background_paper }}>
              <Icon name="event-busy" size={32} color={colors.text_secondary} />
              <Text className="text-sm font-p_med mt-2" style={{ color: colors.text_secondary }}>
                No students match your search.
              </Text>
            </View>
          ) : (
            filteredStudents.slice(0, 10).map((student, index) => {
              const rawIdentifier = getStudentIdentifier(student);
              const identifier = rawIdentifier ?? `student-${index}`;
              const isSelected =
                selectedStudent && getStudentIdentifier(selectedStudent) === rawIdentifier;

              return (
                <TouchableOpacity
                  key={identifier}
                  className="mb-3 p-4 rounded-2xl border"
                  activeOpacity={Activity_Opacity}
                  onPress={() => setSelectedStudent(student)}
                  style={{
                    backgroundColor: isSelected ? colors.primary_main + '12' : colors.background_paper,
                    borderColor: isSelected ? colors.primary_main : colors.background_default,
                  }}
                >
                  <View className="flex-row justify-between items-center">
                    <View className="flex-1">
                      <Text className="text-base font-p_bold" style={{ color: colors.text_primary }}>
                        {student.name}
                      </Text>
                      <Text className="text-xs font-p_reg mt-1" style={{ color: colors.text_secondary }}>
                        {formatTag(student)}
                      </Text>
                      {student.current_status && (
                        <View className="flex-row items-center mt-1">
                          <View 
                            className="w-2 h-2 rounded-full mr-1"
                            style={{ 
                              backgroundColor: student.current_status === 'IN_HOSTEL' 
                                ? colors.primary_main 
                                : colors.error_main 
                            }}
                          />
                          <Text className="text-xs font-p_reg" style={{ color: colors.text_secondary }}>
                            {student.current_status === 'IN_HOSTEL' ? 'In Hostel' : 'Outside'}
                          </Text>
                        </View>
                      )}
                    </View>
                    {isSelected && (
                      <Icon name="check-circle" size={24} color={colors.primary_main} />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <Text className="text-sm font-p_semi mb-3" style={{ color: colors.text_primary }}>
          Movement Type
        </Text>
        <View className="flex-row justify-between mb-4">
          {MOVEMENT_TYPES.map((option, index) => {
            const isSelected = movementType === option.key;
            const isLast = index === MOVEMENT_TYPES.length - 1;
            
            // Disable Entry if student is IN_HOSTEL, disable Exit if student is OUTSIDE
            const isDisabled = selectedStudent ? (
              (option.key === 'Entry' && selectedStudent.current_status === 'IN_HOSTEL') ||
              (option.key === 'Exit' && selectedStudent.current_status === 'OUTSIDE')
            ) : false;
            
            return (
              <TouchableOpacity
                key={option.key}
                className="flex-1 items-center py-3 rounded-2xl border"
                activeOpacity={isDisabled ? 1 : Activity_Opacity}
                onPress={() => !isDisabled && setMovementType(option.key)}
                disabled={isDisabled}
                style={{
                  marginRight: isLast ? 0 : 12,
                  backgroundColor: isSelected ? colors.primary_main : 'transparent',
                  borderColor: isDisabled ? colors.text_disabled : colors.primary_main,
                  opacity: isDisabled ? 0.5 : 1,
                }}
              >
                <Icon
                  name={option.icon}
                  size={22}
                  color={isDisabled 
                    ? colors.text_disabled 
                    : (isSelected ? colors.text_temp : colors.primary_main)
                  }
                />
                <Text
                  className="text-sm font-p_med mt-2"
                  style={{ 
                    color: isDisabled 
                      ? colors.text_disabled 
                      : (isSelected ? colors.text_temp : colors.primary_main)
                  }}
                >
                  {option.key}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text className="text-sm font-p_semi mb-3" style={{ color: colors.text_primary }}>
          Status
        </Text>
        <View className="flex-row flex-wrap mb-4">
          {STATUS_OPTIONS.map(option => {
            const selected = status === option;
            return (
              <TouchableOpacity
                key={option}
                className="px-4 py-2 rounded-full mr-2 mb-2 border"
                activeOpacity={Activity_Opacity}
                onPress={() => setStatus(option)}
                style={{
                  backgroundColor: selected ? colors.primary_main : 'transparent',
                  borderColor: selected ? colors.primary_main : colors.background_default,
                }}
              >
                <Text
                  className="text-xs font-p_med"
                  style={{ color: selected ? colors.text_temp : colors.text_primary }}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text className="text-sm font-p_semi mb-2" style={{ color: colors.text_primary }}>
          Remarks (optional)
        </Text>
        <View
          className="rounded-2xl px-4 py-3 mb-6"
          style={{ backgroundColor: colors.background_paper }}
        >
          <TextInput
            multiline
            numberOfLines={3}
            placeholder="Notes for this movement..."
            placeholderTextColor={colors.text_secondary}
            value={remarks}
            onChangeText={setRemarks}
            className="text-base font-p_reg"
            style={{ color: colors.text_primary }}
          />
        </View>

        <TouchableOpacity
          className="py-4 rounded-2xl mb-10"
          activeOpacity={Activity_Opacity}
          onPress={handleSubmit}
          disabled={isLoading}
          style={{
            backgroundColor: colors.primary_main,
            opacity: isLoading ? 0.6 : 1,
          }}
        >
          <View className="flex-row items-center justify-center">
            <Icon name="save" size={20} color={colors.text_temp} />
            <Text className="text-base font-p_semi ml-2" style={{ color: colors.text_temp }}>
              Save Record
            </Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

