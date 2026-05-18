import { create } from 'zustand';

import type { UserAddress } from '../types';

type AddressInput = Omit<UserAddress, 'id' | 'isDefault'> & {
  isDefault?: boolean;
};

type AddressState = {
  addresses: UserAddress[];
  addAddress: (address: AddressInput) => UserAddress;
  deleteAddress: (id: string) => void;
  getAddressById: (id: string) => UserAddress | undefined;
  getDefaultAddress: () => UserAddress | undefined;
  setDefaultAddress: (id: string) => void;
  updateAddress: (id: string, address: AddressInput) => void;
};

const seededAddresses: UserAddress[] = [
  {
    city: 'Subang Jaya',
    id: 'address-1',
    isDefault: true,
    label: 'Campus hostel',
    line1: 'Block B, Student Residence',
    line2: 'Near main entrance',
    notes: 'Meet at lobby after class hours.',
    phone: '012-345 6789',
    postalCode: '47500',
    receiverName: 'Student Seller',
    state: 'Selangor',
  },
];

function normalizeDefault(addresses: UserAddress[], defaultId?: string) {
  if (addresses.length === 0) {
    return addresses;
  }

  const nextDefaultId = defaultId ?? addresses.find((address) => address.isDefault)?.id ?? addresses[0].id;
  return addresses.map((address) => ({
    ...address,
    isDefault: address.id === nextDefaultId,
  }));
}

export const useAddressStore = create<AddressState>((set, get) => ({
  addresses: seededAddresses,
  addAddress: (input) => {
    const address: UserAddress = {
      ...input,
      id: `address-${Date.now()}`,
      isDefault: input.isDefault ?? get().addresses.length === 0,
    };

    set((state) => ({
      addresses: normalizeDefault([address, ...state.addresses], address.isDefault ? address.id : undefined),
    }));

    return address;
  },
  deleteAddress: (id) => {
    set((state) => ({
      addresses: normalizeDefault(state.addresses.filter((address) => address.id !== id)),
    }));
  },
  getAddressById: (id) => get().addresses.find((address) => address.id === id),
  getDefaultAddress: () => get().addresses.find((address) => address.isDefault),
  setDefaultAddress: (id) => {
    set((state) => ({
      addresses: normalizeDefault(state.addresses, id),
    }));
  },
  updateAddress: (id, input) => {
    set((state) => {
      const updatedAddresses = state.addresses.map((address) =>
        address.id === id
          ? {
              ...address,
              ...input,
              isDefault: input.isDefault ?? address.isDefault,
            }
          : address,
      );

      return {
        addresses: normalizeDefault(updatedAddresses, input.isDefault ? id : undefined),
      };
    });
  },
}));
