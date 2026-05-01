import React, { useMemo, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { MaterialCommunityIcons } from "@expo/vector-icons";

type Option = { label: string; value: string };

interface PickerFieldProps {
  label?: string;
  value: string | null;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  error?: string;
  required?: boolean;
}

export function PickerField({
  label,
  value,
  onChange,
  options,
  placeholder = "Zgjidhni...",
  error,
  required = false,
}: PickerFieldProps) {
  const [open, setOpen] = useState(false);

  const selectedLabel = useMemo(() => {
    const found = options.find((o) => o.value === value);
    return found?.label ?? placeholder;
  }, [options, value, placeholder]);

  const isPlaceholder = !options.find((o) => o.value === value);

  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>
          {label} {required && <Text style={styles.required}>*</Text>}
        </Text>
      )}

      <Pressable
        onPress={() => setOpen(true)}
        style={[styles.pickerButton, error ? styles.pickerButtonError : null]}
      >
        <Text
          style={[
            styles.pickerButtonText,
            isPlaceholder && styles.placeholderText,
          ]}
        >
          {selectedLabel}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={20} color="#9CA3AF" />
      </Pressable>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        {/* Backdrop */}
        <Pressable onPress={() => setOpen(false)} style={styles.backdrop} />

        {/* Bottom Sheet */}
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{label || "Zgjidhni"}</Text>
            <TouchableOpacity
              onPress={() => setOpen(false)}
              style={styles.doneButton}
            >
              <Text style={styles.doneButtonText}>U krye</Text>
            </TouchableOpacity>
          </View>

          <Picker
            selectedValue={value ?? ""}
            onValueChange={(v) => {
              if (v !== "") onChange(String(v));
            }}
            style={[
              styles.picker,
              { height: Platform.OS === "ios" ? 220 : 48 },
            ]}
            itemStyle={styles.pickerItem}
          >
            <Picker.Item key="" label={placeholder} value="" color="#6B7280" />
            {options.map((opt) => (
              <Picker.Item
                key={opt.value}
                label={opt.label}
                value={opt.value}
                color="#ffffff"
              />
            ))}
          </Picker>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#E5E7EB",
  },
  required: {
    color: "#EF4444",
  },
  pickerButton: {
    height: 50,
    backgroundColor: "rgba(31, 41, 55, 0.5)",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(75, 85, 99, 0.3)",
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pickerButtonError: {
    borderColor: "#EF4444",
  },
  pickerButtonText: {
    fontSize: 16,
    color: "#ffffff",
  },
  placeholderText: {
    color: "#6B7280",
  },
  errorText: {
    fontSize: 12,
    color: "#EF4444",
    marginTop: 4,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  sheet: {
    backgroundColor: "#192633",
    paddingTop: 16,
    paddingBottom: Platform.OS === "ios" ? 34 : 18,
    paddingHorizontal: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
  },
  doneButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#137fec",
  },
  picker: {
    color: "#ffffff",
  },
  pickerItem: {
    color: "#ffffff",
  },
});
