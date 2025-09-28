
'use client';

import { useEffect, useState, useCallback } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import { messaging } from '@/lib/firebase';
import { useAuth } from '@/context/auth-provider';
import { useLibrary } from '@/context/library-provider';
import { useToast } from './use-toast';

export const useNotificationPermission = () => {
    const { user, refreshUser } = useAuth();
    const { updateStudentProfile } = useLibrary();
    const { toast } = useToast();
    const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | null>(null);

    useEffect(() => {
        if (typeof window !== 'undefined' && 'Notification' in window) {
            setNotificationPermission(Notification.permission);
        }
    }, []);

    const requestPermission = useCallback(async () => {
        if (!messaging || !user || user.role !== 'student' || typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

        try {
            const permission = await Notification.requestPermission();
            setNotificationPermission(permission);

            if (permission === 'granted') {
                console.log('Notification permission granted.');
                const swRegistration = await navigator.serviceWorker.ready;
                const currentToken = await getToken(messaging, { serviceWorkerRegistration: swRegistration });
                
                if (currentToken) {
                    console.log('FCM Token:', currentToken);
                    if (user.fcmToken !== currentToken) {
                        await updateStudentProfile(user.id, { fcmToken: currentToken });
                        await refreshUser();
                        toast({ title: "Notifications Enabled", description: "You will now receive updates." });
                    }
                } else {
                     console.log('No registration token available. Request permission to generate one.');
                }
            } else {
                console.log('Notification permission denied.');
                 toast({
                    variant: 'destructive',
                    title: 'Notifications Disabled',
                    description: 'You will not receive important reminders about due dates and fines.',
                });
            }
        } catch (error) {
            console.error('An error occurred while requesting permission or getting token. ', error);
            toast({
                variant: 'destructive',
                title: 'Notification Error',
                description: 'Could not get permission to send notifications.',
            });
        }
    }, [user, updateStudentProfile, refreshUser, toast]);

    useEffect(() => {
        const autoRequestPermission = async () => {
            if (user && user.role === 'student' && Notification.permission === 'granted' && !user.fcmToken) {
                 if (messaging) {
                    const swRegistration = await navigator.serviceWorker.ready;
                    const currentToken = await getToken(messaging, { serviceWorkerRegistration: swRegistration });
                    if (currentToken) {
                        await updateStudentProfile(user.id, { fcmToken: currentToken });
                        await refreshUser();
                    }
                 }
            }
        };
        autoRequestPermission();
    }, [user, updateStudentProfile, refreshUser]);


    useEffect(() => {
        if (!messaging) return;
        
        const unsubscribe = onMessage(messaging, (payload) => {
            console.log('Message received. ', payload);
            toast({
                title: payload.notification?.title,
                description: payload.notification?.body,
            });
        });

        return () => {
            unsubscribe();
        };
    }, [toast]);
    
    return { notificationPermission, requestPermission };
};
