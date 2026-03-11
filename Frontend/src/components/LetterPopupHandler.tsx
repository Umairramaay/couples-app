import { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useUnreadLetterPopups, useMarkLetterAsRead } from '../hooks/useLetter';
import { useToast } from '../context/ToastContext';
import LetterPopupModal from './LetterPopupModal';
import type { Letter } from '../types/auth';

/**
 * LetterPopupHandler Component
 * Handles displaying unread letter pop-ups on app load
 * Manages the flow of showing one pop-up at a time
 * Shows on any protected page EXCEPT the Letters page (don't show while browsing Letters)
 */
export default function LetterPopupHandler() {
  const location = useLocation();
  const { addToast } = useToast();
  const { data: unreadPopups = [], isLoading, refetch, error } = useUnreadLetterPopups();
  const { mutate: markAsRead, isPending: isMarkingRead } = useMarkLetterAsRead();

  const [currentPopupIndex, setCurrentPopupIndex] = useState(0);
  const [isReadLater, setIsReadLater] = useState(false);
  const [hasCheckedOnMount, setHasCheckedOnMount] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const confirmationTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Filter out read letters
  const pendingPopups = unreadPopups.filter(letter => !letter.is_read);

  // Display current pop-up if available
  const currentPopup = !isReadLater && pendingPopups.length > 0 
    ? pendingPopups[currentPopupIndex]
    : null;

  // Log state for debugging
  useEffect(() => {
    console.log('🔴 LetterPopupHandler state:', {
      pathname: location.pathname,
      isLettersPage: location.pathname.startsWith('/letters'),
      unreadPopupsCount: unreadPopups.length,
      pendingPopupsCount: pendingPopups.length,
      currentPopupIndex,
      isReadLater,
      hasCheckedOnMount,
      isLoading,
      currentPopupId: currentPopup?.id,
      showConfirmation,
    });
  }, [unreadPopups, pendingPopups.length, currentPopupIndex, isReadLater, hasCheckedOnMount, isLoading, currentPopup, showConfirmation, location.pathname]);

  // Force refetch on mount to check for new letters
  useEffect(() => {
    const checkForLetters = async () => {
      console.log('🔄 LetterPopupHandler mounted/location changed, checking for unread letters..., pathname:', location.pathname);
      console.log('📊 Current unreadPopups:', unreadPopups);
      const result = await refetch();
      console.log('📨 Unread letters check result:', result.data);
      console.log('📨 Refetch status:', result.status);
      setHasCheckedOnMount(true);
    };
    
    if (!hasCheckedOnMount) {
      checkForLetters();
    }

    // Cleanup timer if component unmounts
    return () => {
      if (confirmationTimerRef.current) {
        clearTimeout(confirmationTimerRef.current);
        confirmationTimerRef.current = null;
      }
    };
  }, [refetch, hasCheckedOnMount, location.pathname]);

  const handleMarkAsRead = (letterId: string) => {
    console.log('✓ Marking letter as read:', letterId);
    markAsRead(letterId, {
      onSuccess: (readLetter) => {
        console.log('✅ Backend confirmed! Letter marked as read:', readLetter.id);
        
        // Show confirmation message
        setShowConfirmation(true);
        
        // After 1.5 seconds, move to next letter or close
        confirmationTimerRef.current = setTimeout(() => {
          console.log('⏱️ Confirmation timeout - refetching unread letters...');
          // Refetch to get fresh unread list
          refetch().then((result) => {
            console.log('🔄 Refetch completed, data:', result.data);
            
            // Get fresh count of pending popups
            const freshPendingPopups = (result.data || []).filter(letter => !letter.is_read);
            console.log('📊 Fresh pending popups count:', freshPendingPopups.length);
            
            if (freshPendingPopups.length > 0) {
              console.log('📬 Moving to next letter');
              setCurrentPopupIndex(0);
              setIsReadLater(false);
            } else {
              // No more pop-ups, close the modal
              console.log('🎉 All letters read!');
              setIsReadLater(true);
              addToast('💌 All messages read! Check your Letters section to archive them.', 'success');
            }
            setShowConfirmation(false);
          });
        }, 1500);
      },
      onError: (error: any) => {
        const errorMsg = error?.response?.data?.detail || 'Failed to mark letter as read';
        console.error('❌ Backend error marking letter as read:', errorMsg);
        addToast(errorMsg, 'error');
      },
    });
  };

  const handleReadLater = () => {
    setIsReadLater(true);
  };

  // Reset index when unread popups change
  useEffect(() => {
    console.log('📬 Pending popups updated:', pendingPopups.length, pendingPopups);
    setCurrentPopupIndex(0);
    
    // If new popups arrive, reset the isReadLater flag so they can be shown
    if (pendingPopups.length > 0) {
      console.log('✅ New popups detected, resetting isReadLater to false');
      setIsReadLater(false);
    } else {
      console.log('📭 No pending popups, setting isReadLater to true');
      setIsReadLater(true);
    }
  }, [pendingPopups.length]);

  // Cleanup timer when location changes
  useEffect(() => {
    console.log('📍 Page navigated to:', location.pathname);
    console.log('📊 Pop-up state on navigation - isReadLater:', isReadLater, 'currentPopupIndex:', currentPopupIndex, 'pendingPopupsCount:', pendingPopups.length);
    
    return () => {
      if (confirmationTimerRef.current) {
        clearTimeout(confirmationTimerRef.current);
        confirmationTimerRef.current = null;
        console.log('🧹 Cleaned up confirmation timer on location change');
      }
    };
  }, [location.pathname, isReadLater, currentPopupIndex, pendingPopups.length]);

  // Show error if fetching failed
  if (error && !isLoading) {
    console.error('Failed to fetch unread letters:', error);
  }

  // Don't show pop-ups when user is on the Letters page - use conditional rendering, not early return
  const isLettersPage = location.pathname.startsWith('/letters');
  if (isLettersPage) {
    return null;
  }

  // Log final decision
  console.log('🔍 Final pop-up decision:', {
    pathname: location.pathname,
    isLettersPage,
    hasCheckedOnMount,
    isLoading,
    currentPopupExists: currentPopup ? 'yes' : 'no',
    currentPopupId: currentPopup?.id,
    reason: isLettersPage ? 'letters-page-hidden' : !hasCheckedOnMount ? 'not-checked' : isLoading ? 'loading' : !currentPopup ? 'no-current-popup' : 'show-modal'
  });

  // Don't show loading state or null - wait until we have checked and there are no popups
  const shouldShowModal = !isLettersPage && hasCheckedOnMount && !isLoading && !!currentPopup;
  
  console.log('📱 Modal visibility check:', {
    pathname: location.pathname,
    isLettersPage,
    shouldShowModal,
    reasons: {
      isLettersPage: `Letters page - ${isLettersPage}`,
      hasCheckedOnMount: `Checked on mount - ${hasCheckedOnMount}`,
      isLoading: `Is loading - ${isLoading}`,
      hasCurrentPopup: `Has current popup - ${!!currentPopup}`,
    }
  });

  if (!shouldShowModal) {
    return null;
  }

  console.log('💌 Rendering letter popup for letter:', currentPopup.id, 'on page:', location.pathname);

  return (
    <>
      <LetterPopupModal
        letter={currentPopup}
        onRead={handleMarkAsRead}
        isLoading={false}
      />
      
      {/* Confirmation overlay after backend confirms */}
      {showConfirmation && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-gradient-to-br from-green-900/50 to-emerald-900/50 border border-green-500/50 rounded-2xl p-12 text-center backdrop-blur-xl max-w-sm">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500/20 border border-green-500/50 mb-6 animate-pulse">
              <div className="text-4xl">✓</div>
            </div>
            <p className="text-2xl font-bold text-green-300 mb-2">Letter Saved!</p>
            <p className="text-sm text-gray-300">
              Your partner's message has been saved to your archive
            </p>
          </div>
        </div>
      )}
    </>
  );
}
