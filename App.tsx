import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import * as Speech from 'expo-speech';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useVideoPlayer, VideoView } from 'expo-video';
import {
  BUILT_IN_QUESTION_COUNT,
  makeQuestionSession,
  type QuizQuestion,
} from './src/questions';
import {
  completeDailyStreak,
  DEFAULT_STATS,
  loadPlayerStats,
  localCalendarDate,
  resetPlayerData,
  savePlayerStats,
  type PlayerStats,
} from './src/storage';

const SESSION_LENGTH = 10;
const QUESTION_SECONDS = 15;
const HINT_COIN_COST = 25;
const PRIVACY_URL = 'https://rickytriesstuff.github.io/my-knowledge-test/privacy-policy.html';
const TERMS_URL = 'https://rickytriesstuff.github.io/my-knowledge-test/terms.html';
const SUBSCRIPTIONS_URL = 'https://play.google.com/store/account/subscriptions';
const SUPPORT_URL = 'mailto:realrick114@gmail.com';
const API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY ?? '';

type Screen = 'home' | 'play' | 'result';
type Feedback = { selectedIndex: number | null; correct: boolean };
type ModalName = 'shop' | 'settings' | null;

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function ActionButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  compact = false,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        compact && styles.actionButtonCompact,
        variant === 'primary' && styles.actionPrimary,
        variant === 'secondary' && styles.actionSecondary,
        variant === 'ghost' && styles.actionGhost,
        variant === 'danger' && styles.actionDanger,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
      ]}
    >
      <Text
        style={[
          styles.actionButtonText,
          variant === 'secondary' && styles.actionSecondaryText,
          variant === 'ghost' && styles.actionGhostText,
          variant === 'danger' && styles.actionDangerText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#080911',
  },
  backgroundVideo: {
    width: '100%',
    height: '100%',
  },
  videoColorWash: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  page: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'web' ? 22 : 14,
    paddingBottom: 42,
  },
  neonOrbTop: {
    position: 'absolute',
    top: 78,
    right: -112,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(125, 70, 255, 0.08)',
  },
  neonOrbBottom: {
    position: 'absolute',
    bottom: 80,
    left: -145,
    width: 270,
    height: 270,
    borderRadius: 135,
    backgroundColor: 'rgba(55, 207, 240, 0.05)',
  },
  topBar: {
    minHeight: 55,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C5FF62',
    transform: [{ rotate: '-6deg' }],
  },
  brandMarkText: {
    fontSize: 24,
    lineHeight: 28,
    color: '#10131A',
    fontWeight: '900',
  },
  brandTitle: {
    color: '#F6F5FF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  brandSub: {
    marginTop: 3,
    color: '#8E90AA',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 2,
  },
  topActions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#2D2E46',
    backgroundColor: 'rgba(26, 27, 47, 0.9)',
  },
  iconButtonText: {
    fontSize: 17,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: 'rgba(255, 209, 99, 0.32)',
    borderRadius: 12,
    backgroundColor: 'rgba(255, 209, 99, 0.1)',
  },
  noticeText: {
    flex: 1,
    color: '#FFE6A5',
    fontSize: 12,
    lineHeight: 17,
  },
  noticeDismiss: {
    color: '#FFE6A5',
    fontSize: 21,
    fontWeight: '600',
  },
  loadingCard: {
    minHeight: 360,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#292A42',
    backgroundColor: 'rgba(21, 22, 39, 0.84)',
  },
  loadingIcon: {
    fontSize: 42,
    marginBottom: 16,
  },
  loadingTitle: {
    marginBottom: 8,
    color: '#C5FF62',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 2,
  },
  mutedText: {
    color: '#A0A2B8',
    fontSize: 13,
  },
  homeContent: {
    gap: 18,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 5,
    paddingBottom: 2,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'center',
    marginBottom: 19,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(197, 255, 98, 0.32)',
    borderRadius: 20,
    backgroundColor: 'rgba(197, 255, 98, 0.08)',
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#C5FF62',
  },
  liveBadgeText: {
    color: '#D5F9A0',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.7,
  },
  heroTitle: {
    color: '#F8F7FF',
    fontSize: 38,
    lineHeight: 43,
    textAlign: 'center',
    fontWeight: '900',
    letterSpacing: -1.5,
  },
  heroHighlight: {
    color: '#C5FF62',
  },
  heroCaption: {
    maxWidth: 325,
    marginTop: 12,
    color: '#A6A7BC',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  streakCard: {
    overflow: 'hidden',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#36314E',
  },
  streakGradient: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    gap: 12,
  },
  streakFlame: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: 'rgba(255, 164, 86, 0.12)',
  },
  streakFlameText: {
    fontSize: 24,
  },
  streakCopy: {
    flex: 1,
  },
  streakValue: {
    color: '#FFF5E7',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  streakCaption: {
    marginTop: 5,
    color: '#A3A1B8',
    fontSize: 11,
  },
  freezePlus: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: '#3A3153',
  },
  freezePlusText: {
    color: '#E4D2FF',
    fontSize: 22,
    lineHeight: 25,
    fontWeight: '700',
  },
  statsPanel: {
    padding: 15,
    borderWidth: 1,
    borderColor: '#27283E',
    borderRadius: 18,
    backgroundColor: 'rgba(20, 21, 38, 0.82)',
  },
  statsPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  sectionTitle: {
    color: '#F5F3FF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  xpBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    overflow: 'hidden',
    color: '#D6FFA0',
    backgroundColor: 'rgba(197, 255, 98, 0.1)',
    fontSize: 10,
    fontWeight: '900',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 12,
  },
  statTile: {
    width: '50%',
    minHeight: 48,
    justifyContent: 'center',
  },
  statValue: {
    color: '#F5F4FF',
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  statLabel: {
    marginTop: 3,
    color: '#898BA5',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  quizBankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#27283E',
    borderRadius: 16,
    backgroundColor: 'rgba(18, 19, 34, 0.7)',
  },
  bankCount: {
    color: '#F5F4FF',
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
  },
  bankLabel: {
    marginTop: 4,
    color: '#898BA5',
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },
  bankDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#33344B',
  },
  actionButton: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
    borderRadius: 15,
  },
  actionButtonCompact: {
    minHeight: 44,
    paddingHorizontal: 13,
    borderRadius: 13,
  },
  actionPrimary: {
    borderWidth: 1,
    borderColor: '#D4FF8D',
    backgroundColor: '#C5FF62',
    shadowColor: '#C5FF62',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
  },
  actionSecondary: {
    borderWidth: 1,
    borderColor: '#49436C',
    backgroundColor: '#211F38',
  },
  actionGhost: {
    borderWidth: 1,
    borderColor: '#33344A',
    backgroundColor: 'rgba(20, 21, 38, 0.72)',
  },
  actionDanger: {
    borderWidth: 1,
    borderColor: 'rgba(255, 95, 119, 0.35)',
    backgroundColor: 'rgba(255, 95, 119, 0.1)',
  },
  actionButtonText: {
    color: '#161A11',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  actionSecondaryText: {
    color: '#EDE9FF',
  },
  actionGhostText: {
    color: '#C4C3D7',
  },
  actionDangerText: {
    color: '#FF8D9E',
  },
  buttonDisabled: {
    opacity: 0.46,
  },
  buttonPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.985 }],
  },
  homeSecondaryActions: {
    flexDirection: 'row',
    gap: 10,
  },
  footerCopy: {
    marginTop: -4,
    color: '#73758E',
    fontSize: 9,
    lineHeight: 15,
    textAlign: 'center',
  },
  gameContent: {
    gap: 14,
  },
  gameMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counterPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#34354D',
    borderRadius: 12,
    backgroundColor: '#17182A',
  },
  counterText: {
    color: '#EFF0FC',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  counterMuted: {
    color: '#85869F',
  },
  liveScore: {
    minWidth: 86,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(197, 255, 98, 0.28)',
    borderRadius: 12,
    backgroundColor: 'rgba(197, 255, 98, 0.08)',
  },
  scoreBolt: {
    fontSize: 12,
  },
  liveScoreText: {
    color: '#D9FFA1',
    fontSize: 13,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: -8,
  },
  timerCaption: {
    color: '#9192AA',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  timerDigits: {
    color: '#F4F3FF',
    fontSize: 14,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  timerUrgent: {
    color: '#FF6684',
  },
  timerTrack: {
    height: 8,
    overflow: 'hidden',
    borderRadius: 8,
    backgroundColor: '#28293C',
  },
  timerFill: {
    height: '100%',
    borderRadius: 8,
  },
  questionCard: {
    minHeight: 190,
    justifyContent: 'space-between',
    marginTop: 2,
    paddingHorizontal: 21,
    paddingTop: 19,
    paddingBottom: 14,
    borderWidth: 2,
    borderColor: '#D7D8E4',
    borderRadius: 21,
    backgroundColor: '#FAFAFF',
    shadowColor: '#8873FF',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 5 },
  },
  questionCategory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  categoryIcon: {
    fontSize: 15,
  },
  questionCategoryText: {
    color: '#5D5E71',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.3,
  },
  questionText: {
    marginTop: 16,
    marginBottom: 18,
    color: '#171824',
    fontSize: 22,
    lineHeight: 29,
    fontWeight: '900',
    letterSpacing: -0.45,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E6E6EF',
  },
  cardFooterText: {
    color: '#77788B',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  cardFooterNumber: {
    color: '#A2A3B1',
    fontSize: 10,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  optionsList: {
    gap: 9,
  },
  optionButton: {
    minHeight: 57,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#32334B',
    borderRadius: 15,
    backgroundColor: 'rgba(24, 25, 43, 0.94)',
  },
  optionCorrect: {
    borderColor: '#63D989',
    backgroundColor: 'rgba(31, 126, 71, 0.25)',
  },
  optionWrong: {
    borderColor: '#FF657D',
    backgroundColor: 'rgba(156, 42, 70, 0.26)',
  },
  optionHidden: {
    opacity: 0.2,
  },
  optionPressed: {
    borderColor: '#C5FF62',
    transform: [{ scale: 0.99 }],
  },
  optionLetter: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
    borderRadius: 11,
    backgroundColor: '#2B2C43',
  },
  optionLetterCorrect: {
    backgroundColor: '#55C97A',
  },
  optionLetterWrong: {
    backgroundColor: '#E75673',
  },
  optionLetterText: {
    color: '#B9B9CC',
    fontSize: 11,
    fontWeight: '900',
  },
  optionLetterTextActive: {
    color: '#FFFFFF',
  },
  optionText: {
    flex: 1,
    color: '#F1F0FC',
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
  optionTextCorrect: {
    color: '#BCFFD0',
  },
  optionTextWrong: {
    color: '#FFC0CA',
  },
  optionChevron: {
    width: 18,
    color: '#E8E8F4',
    fontSize: 19,
    fontWeight: '900',
    textAlign: 'center',
  },
  gameBottom: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 2,
  },
  feedbackText: {
    flex: 1,
    color: '#B0B1C4',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.65,
  },
  hintButton: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: '#53467C',
    borderRadius: 12,
    backgroundColor: '#28213E',
  },
  hintIcon: {
    fontSize: 13,
  },
  hintText: {
    color: '#E0D3FF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  inlineNotice: {
    marginTop: -6,
    color: '#E2D6FF',
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
  },
  resultContent: {
    gap: 13,
    paddingTop: 14,
  },
  resultCard: {
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 27,
    borderWidth: 1,
    borderColor: '#343652',
    borderRadius: 24,
  },
  resultEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  eyebrow: {
    color: '#C5FF62',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
  },
  resultTitle: {
    marginTop: 8,
    color: '#F5F4FF',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  resultScore: {
    marginTop: 21,
    color: '#C5FF62',
    fontSize: 53,
    fontWeight: '900',
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
  },
  resultScoreCaption: {
    marginTop: 1,
    color: '#9D9FB6',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  resultStats: {
    width: '100%',
    flexDirection: 'row',
    marginTop: 25,
    paddingTop: 17,
    borderTopWidth: 1,
    borderTopColor: '#3B3D57',
  },
  modalScrim: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(5, 6, 14, 0.72)',
  },
  modalSheet: {
    width: '100%',
    maxWidth: 620,
    maxHeight: '91%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 11,
    paddingBottom: Platform.OS === 'web' ? 22 : 32,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderWidth: 1,
    borderColor: '#3A3B55',
    backgroundColor: '#121322',
  },
  modalHandle: {
    width: 40,
    height: 4,
    alignSelf: 'center',
    marginBottom: 19,
    borderRadius: 3,
    backgroundColor: '#55566C',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalEyebrow: {
    color: '#A7A0CB',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  modalTitle: {
    marginTop: 5,
    color: '#F5F4FF',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  closeButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: '#26273C',
  },
  closeButtonText: {
    marginTop: -2,
    color: '#E8E7F5',
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '400',
  },
  modalScroll: {
    flexGrow: 0,
  },
  modalContent: {
    gap: 11,
    paddingBottom: 13,
  },
  vipCard: {
    padding: 17,
    borderWidth: 1,
    borderColor: '#524677',
    borderRadius: 19,
  },
  vipCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vipIcon: {
    fontSize: 25,
  },
  vipLabel: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: 'rgba(197, 255, 98, 0.13)',
  },
  vipLabelText: {
    color: '#D9FFA0',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  vipTitle: {
    marginTop: 8,
    color: '#F8F5FF',
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  vipDescription: {
    marginTop: 5,
    color: '#B8B4CC',
    fontSize: 11,
    lineHeight: 17,
  },
  priceAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 16,
  },
  priceText: {
    color: '#F8F5FF',
    fontSize: 20,
    fontWeight: '900',
  },
  pricePeriod: {
    color: '#ABA8BF',
    fontSize: 10,
    fontWeight: '600',
  },
  vipBuyButton: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#C5FF62',
  },
  vipBuyText: {
    color: '#161A11',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  shopSectionTitle: {
    marginTop: 9,
    marginBottom: 1,
    color: '#AEADC2',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.3,
  },
  productCard: {
    minHeight: 69,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 11,
    borderWidth: 1,
    borderColor: '#303149',
    borderRadius: 15,
    backgroundColor: '#1A1B2C',
  },
  productIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: '#292743',
  },
  productEmoji: {
    fontSize: 19,
  },
  productCopy: {
    flex: 1,
  },
  productName: {
    color: '#F1F0FA',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  productDescription: {
    marginTop: 4,
    color: '#9899B0',
    fontSize: 9,
    lineHeight: 13,
  },
  productBuy: {
    minWidth: 62,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: '#312D4D',
  },
  productPrice: {
    color: '#E7DEFF',
    fontSize: 10,
    fontWeight: '900',
  },
  adButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#44445B',
    borderRadius: 13,
    backgroundColor: '#191A29',
  },
  adIcon: {
    color: '#C5FF62',
    fontSize: 11,
  },
  adButtonText: {
    color: '#C8C7D7',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.65,
  },
  adComingSoon: {
    color: '#8E8FA6',
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  devToggleCard: {
    minHeight: 65,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#41572F',
    borderRadius: 14,
    backgroundColor: 'rgba(119, 165, 58, 0.1)',
  },
  storeFootnote: {
    color: '#898AA1',
    fontSize: 9,
    lineHeight: 14,
    textAlign: 'center',
  },
  musicCredit: {
    gap: 5,
    paddingVertical: 8,
  },
  musicCreditLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  musicCreditLink: {
    color: '#BEB0F2',
    fontSize: 9,
    textDecorationLine: 'underline',
  },
  settingRow: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#303149',
    borderRadius: 14,
    backgroundColor: '#1A1B2C',
  },
  settingCopy: {
    flex: 1,
  },
  settingTitle: {
    color: '#F0EFFA',
    fontSize: 11,
    fontWeight: '800',
  },
  settingCaption: {
    marginTop: 4,
    color: '#9899B0',
    fontSize: 9,
    lineHeight: 14,
  },
  settingsInfoCard: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#303149',
    borderRadius: 14,
    backgroundColor: '#1A1B2C',
  },
  settingsInfoIcon: {
    fontSize: 21,
  },
  resetDivider: {
    height: 1,
    marginTop: 8,
    backgroundColor: '#343549',
  },
  resetConfirm: {
    gap: 12,
    paddingTop: 12,
    paddingBottom: 8,
  },
  resetConfirmIcon: {
    fontSize: 38,
    textAlign: 'center',
  },
  resetConfirmTitle: {
    color: '#F5F4FF',
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
  },
  resetConfirmCopy: {
    marginBottom: 5,
    color: '#AAAABD',
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
  },
  modalNotice: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 209, 99, 0.32)',
    borderRadius: 12,
    backgroundColor: 'rgba(255, 209, 99, 0.1)',
  },
  modalNoticeText: {
    color: '#FFE6A5',
    fontSize: 10,
    lineHeight: 15,
  },
});

function StatTile({ label, value, accent = '#C5FF62' }: { label: string; value: string; accent?: string }) {
  return (
    <View style={styles.statTile}>
      <Text style={[styles.statValue, { color: accent }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function SettingRow({
  title,
  caption,
  value,
  onValueChange,
}: {
  title: string;
  caption: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingCopy}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingCaption}>{caption}</Text>
      </View>
      <Switch
        accessibilityLabel={title}
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#343347', true: '#8CC642' }}
        thumbColor={value ? '#E6FFBF' : '#C7C7D3'}
      />
    </View>
  );
}

export default function App() {
  const [stats, setStats] = useState<PlayerStats>(DEFAULT_STATS);
  const [screen, setScreen] = useState<Screen>('home');
  const [modal, setModal] = useState<ModalName>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [session, setSession] = useState<QuizQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_SECONDS);
  const [score, setScore] = useState(0);
  const [correctInSession, setCorrectInSession] = useState(0);
  const [preparing, setPreparing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [questionNotice, setQuestionNotice] = useState<string | null>(null);
  const [devVip, setDevVip] = useState(false);
  const [testBilling, setTestBilling] = useState(false);

  const statsRef = useRef(stats);
  const scoreRef = useRef(0);
  const correctRef = useRef(0);
  const answeredRef = useRef(false);
  const feedbackRef = useRef<Feedback | null>(null);
  const completedRef = useRef(false);
  const submitAnswerRef = useRef<(selectedIndex: number | null) => void>(() => undefined);
  const progress = useRef(new Animated.Value(1)).current;
  const slideIn = useRef(new Animated.Value(0)).current;
  const backgroundTint = useRef(new Animated.Value(0)).current;
  const tickPlayer = useAudioPlayer(require('./assets/audio/tick.wav'));
  const correctPlayer = useAudioPlayer(require('./assets/audio/correct.wav'));
  const wrongPlayer = useAudioPlayer(require('./assets/audio/wrong.wav'));
  const musicPlayer = useAudioPlayer(require('./assets/audio/takeoff.mp3'), { updateInterval: 1000 });
  const musicStatus = useAudioPlayerStatus(musicPlayer);
  const backgroundVideo = useVideoPlayer(
    require('./assets/video/quiz-background.mp4'),
    (player) => {
      player.loop = true;
      player.muted = true;
      player.keepScreenOnWhilePlaying = false;
    },
  );
  const currentQuestion = session[questionIndex];

  useEffect(() => {
    let active = true;
    loadPlayerStats()
      .then((savedStats) => {
        if (active) {
          statsRef.current = savedStats;
          setStats(savedStats);
          setDevVip(savedStats.vip);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setNotice(error instanceof Error ? `Could not load saved progress: ${error.message}` : 'Could not load saved progress.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      Speech.stop();
    };
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => backgroundVideo.play());
    return () => cancelAnimationFrame(frame);
  }, [backgroundVideo]);

  useEffect(() => {
    musicPlayer.loop = true;
    musicPlayer.volume = 0.18;
    setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
    }).catch((error: unknown) => {
      setNotice(error instanceof Error ? `Audio setup failed: ${error.message}` : 'Audio setup failed.');
    });
  }, [musicPlayer]);

  useEffect(() => {
    if (stats.musicEnabled) musicPlayer.play();
    else musicPlayer.pause();
  }, [musicPlayer, stats.musicEnabled]);

  useEffect(() => {
    const colorShift = Animated.loop(Animated.timing(backgroundTint, {
      toValue: 4,
      duration: 28000,
      useNativeDriver: false,
    }));
    colorShift.start();
    return () => colorShift.stop();
  }, [backgroundTint]);

  const commitStats = useCallback((nextStats: PlayerStats) => {
    statsRef.current = nextStats;
    setStats(nextStats);
    savePlayerStats(nextStats).catch((error: unknown) => {
      setNotice(error instanceof Error ? `Progress could not be saved: ${error.message}` : 'Progress could not be saved.');
    });
  }, []);

  const playSound = useCallback((player: typeof tickPlayer) => {
    if (!statsRef.current.soundEnabled) return;
    player.seekTo(0)
      .then(() => player.play())
      .catch((error: unknown) => {
        setNotice(error instanceof Error ? `Sound playback failed: ${error.message}` : 'Sound playback failed.');
      });
  }, [tickPlayer]);

  useEffect(() => {
    if (screen !== 'play' || !currentQuestion || feedback || modal) return;
    setSecondsLeft(QUESTION_SECONDS);
    progress.setValue(1);
    const animation = Animated.timing(progress, {
      toValue: 0,
      duration: QUESTION_SECONDS * 1000,
      useNativeDriver: false,
    });
    animation.start();

    let remaining = QUESTION_SECONDS;
    const timer = setInterval(() => {
      remaining -= 1;
      setSecondsLeft(remaining);
      if (remaining === 0) {
        submitAnswerRef.current(null);
      } else {
        playSound(tickPlayer);
      }
    }, 1000);

    return () => {
      clearInterval(timer);
      animation.stop();
    };
  }, [screen, questionIndex, currentQuestion, feedback, modal, progress, playSound, tickPlayer]);

  useEffect(() => {
    if (screen === 'play' && currentQuestion && !feedback && stats.voiceEnabled) {
      Speech.stop();
      Speech.speak(currentQuestion.prompt, { language: 'en-US', rate: 0.94 });
    }
  }, [screen, questionIndex, currentQuestion, feedback, stats.voiceEnabled]);

  useEffect(() => {
    if (!currentQuestion || !feedback || modal) return;
    const nextQuestionTimer = setTimeout(() => {
      if (questionIndex === SESSION_LENGTH - 1) {
        if (!completedRef.current) {
          completedRef.current = true;
          const updated = completeDailyStreak({
            ...statsRef.current,
            highScore: Math.max(statsRef.current.highScore, scoreRef.current),
          }, localCalendarDate());
          commitStats(updated);
        }
        setScreen('result');
        return;
      }
      feedbackRef.current = null;
      answeredRef.current = false;
      setFeedback(null);
      setEliminatedOptions([]);
      setQuestionIndex((index) => index + 1);
    }, 1550);
    return () => clearTimeout(nextQuestionTimer);
  }, [currentQuestion, feedback, modal, questionIndex, commitStats]);

  useEffect(() => {
    if (screen === 'play' && currentQuestion && !feedback) {
      slideIn.setValue(18);
      Animated.timing(slideIn, {
        toValue: 0,
        duration: 260,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    }
  }, [screen, questionIndex, currentQuestion, feedback, slideIn]);

  const submitAnswer = useCallback((selectedIndex: number | null) => {
    if (!currentQuestion || answeredRef.current || feedbackRef.current) return;
    answeredRef.current = true;
    const correct = selectedIndex === currentQuestion.correctIndex;
    const earnedPoints = correct ? 100 + Math.max(0, secondsLeft) * 5 : 0;
    const nextScore = scoreRef.current + earnedPoints;
    scoreRef.current = nextScore;
    setScore(nextScore);
    if (correct) {
      correctRef.current += 1;
      setCorrectInSession(correctRef.current);
    }

    const currentStats = statsRef.current;
    const nextStats: PlayerStats = {
      ...currentStats,
      totalXp: currentStats.totalXp + earnedPoints * (currentStats.vip || devVip ? 2 : 1),
      questionsAnswered: currentStats.questionsAnswered + 1,
      correctAnswers: currentStats.correctAnswers + (correct ? 1 : 0),
      coins: currentStats.coins + (correct ? 1 : 0),
    };
    commitStats(nextStats);
    const answerFeedback = { selectedIndex, correct };
    feedbackRef.current = answerFeedback;
    setFeedback(answerFeedback);
    if (correct) playSound(correctPlayer);
    else playSound(wrongPlayer);
    if (statsRef.current.voiceEnabled) {
      Speech.stop();
      Speech.speak(`The correct answer is ${currentQuestion.options[currentQuestion.correctIndex]}.`, {
        language: 'en-US',
        rate: 0.96,
      });
    }
  }, [currentQuestion, secondsLeft, commitStats, devVip, correctPlayer, wrongPlayer, playSound]);
  submitAnswerRef.current = submitAnswer;

  const startSession = useCallback(async () => {
    setPreparing(true);
    setNotice(null);
    setQuestionNotice(null);
    if (statsRef.current.musicEnabled) musicPlayer.play();
    try {
      const { questions, message } = await makeQuestionSession();
      if (questions.length !== SESSION_LENGTH) {
        throw new Error(`The quiz bank returned ${questions.length} questions; ${SESSION_LENGTH} are required.`);
      }
      setSession(questions);
      setQuestionNotice(message);
      setQuestionIndex(0);
      setFeedback(null);
      feedbackRef.current = null;
      answeredRef.current = false;
      completedRef.current = false;
      scoreRef.current = 0;
      correctRef.current = 0;
      setScore(0);
      setCorrectInSession(0);
      setEliminatedOptions([]);
      setScreen('play');
    } catch (error) {
      setNotice(error instanceof Error ? `Could not start a quiz: ${error.message}` : 'Could not start a quiz.');
    } finally {
      setPreparing(false);
    }
  }, [musicPlayer]);

  const toggleVoice = useCallback((enabled: boolean) => {
    const next = { ...statsRef.current, voiceEnabled: enabled };
    commitStats(next);
    if (!enabled) Speech.stop();
  }, [commitStats]);

  const toggleSound = useCallback((enabled: boolean) => {
    commitStats({ ...statsRef.current, soundEnabled: enabled });
  }, [commitStats]);

  const setMusicEnabled = useCallback((enabled: boolean) => {
    if (enabled) musicPlayer.play();
    else musicPlayer.pause();
    commitStats({ ...statsRef.current, musicEnabled: enabled });
  }, [commitStats, musicPlayer]);

  const toggleMusic = useCallback(() => {
    setMusicEnabled(!musicStatus.playing);
  }, [musicStatus.playing, setMusicEnabled]);

  const useHint = useCallback(() => {
    if (!currentQuestion || feedback || eliminatedOptions.length > 0) return;
    const current = statsRef.current;
    const hasFreeHint = current.hints > 0 || current.vip || devVip;
    if (!hasFreeHint && current.coins < HINT_COIN_COST) {
      setNotice(`You need a hint or ${HINT_COIN_COST} coins to use a hint.`);
      return;
    }
    const incorrectIndexes = currentQuestion.options
      .map((_, index) => index)
      .filter((index) => index !== currentQuestion.correctIndex);
    const eliminated = incorrectIndexes.sort(() => Math.random() - 0.5).slice(0, 2);
    if (!current.vip && !devVip) {
      commitStats(hasFreeHint
        ? { ...current, hints: current.hints - 1 }
        : { ...current, coins: current.coins - HINT_COIN_COST });
    }
    setEliminatedOptions(eliminated);
  }, [currentQuestion, feedback, eliminatedOptions.length, devVip, commitStats]);

  const openExternalLink = useCallback(async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      setNotice(error instanceof Error ? `Could not open link: ${error.message}` : 'Could not open link.');
    }
  }, []);

  const configurePurchases = useCallback(async () => {
    if (Platform.OS === 'web') {
      throw new Error('In-app purchases are available in the Android and iOS app, not in a web browser.');
    }
    if (!API_KEY) {
      throw new Error('Add EXPO_PUBLIC_REVENUECAT_API_KEY to your build environment to enable store billing.');
    }
    const { default: Purchases } = await import('react-native-purchases');
    if (!(await Purchases.isConfigured())) {
      Purchases.configure({ apiKey: API_KEY });
    }
    return Purchases;
  }, []);

  const buyProduct = useCallback(async (productId: string) => {
    setNotice(null);
    try {
      const Purchases = await configurePurchases();
      const offerings = await Purchases.getOfferings();
      const packages = offerings.current?.availablePackages ?? [];
      const selectedPackage = packages.find((item) => item.product.identifier === productId);
      if (!selectedPackage) {
        throw new Error(`“${productId}” is not in the current RevenueCat offering. Configure that product in your dashboard.`);
      }
      const result = await Purchases.purchasePackage(selectedPackage);
      if (productId === 'vip_monthly') {
        const isVip = Boolean(result.customerInfo.entitlements.active.vip)
          || result.customerInfo.activeSubscriptions.includes(productId);
        if (!isVip) throw new Error('The purchase completed, but the VIP entitlement is not active. Check the RevenueCat entitlement configuration.');
        setDevVip(false);
        commitStats({ ...statsRef.current, vip: true });
      } else if (productId === 'hint_pack_10') {
        commitStats({ ...statsRef.current, hints: statsRef.current.hints + 10 });
      } else if (productId === 'streak_freeze') {
        commitStats({ ...statsRef.current, streakFreezes: statsRef.current.streakFreezes + 1 });
      }
      setNotice('Purchase successful. Thanks for supporting My Knowledge Test!');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'The purchase could not be completed.');
    }
  }, [configurePurchases, commitStats]);

  const restorePurchases = useCallback(async () => {
    setNotice(null);
    try {
      const Purchases = await configurePurchases();
      const customerInfo = await Purchases.restorePurchases();
      const isVip = Boolean(customerInfo.entitlements.active.vip)
        || customerInfo.activeSubscriptions.includes('vip_monthly');
      setDevVip(false);
      commitStats({ ...statsRef.current, vip: isVip });
      setNotice(isVip ? 'VIP Pass restored.' : 'No active VIP subscription was found for this store account.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Purchases could not be restored.');
    }
  }, [configurePurchases, commitStats]);

  const handleDevVipToggle = useCallback((enabled: boolean) => {
    setDevVip(enabled);
    setTestBilling(enabled);
    commitStats({ ...statsRef.current, vip: enabled });
  }, [commitStats]);

  const handleReset = useCallback(() => setConfirmReset(true), []);

  const confirmResetData = useCallback(() => {
    resetPlayerData()
      .then(() => {
        statsRef.current = DEFAULT_STATS;
        setStats(DEFAULT_STATS);
        setDevVip(false);
        setTestBilling(false);
        setSession([]);
        setScreen('home');
        setModal(null);
        setConfirmReset(false);
        setNotice(null);
      })
      .catch((error: unknown) => {
        setConfirmReset(false);
        setNotice(error instanceof Error ? `Data reset failed: ${error.message}` : 'Data reset failed.');
      });
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
    setConfirmReset(false);
  }, []);

  const accuracy = stats.questionsAnswered > 0
    ? Math.round((stats.correctAnswers / stats.questionsAnswered) * 100)
    : 0;
  const countdownWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const countdownColor = progress.interpolate({
    inputRange: [0, 0.45, 1],
    outputRange: ['#FF496C', '#FFE052', '#74E879'],
  });
  const backgroundTintColor = backgroundTint.interpolate({
    inputRange: [0, 1, 2, 3, 4],
    outputRange: [
      'rgba(107, 67, 230, 0.22)',
      'rgba(0, 174, 218, 0.19)',
      'rgba(217, 55, 147, 0.20)',
      'rgba(93, 176, 75, 0.18)',
      'rgba(107, 67, 230, 0.22)',
    ],
  });

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <VideoView
        style={[StyleSheet.absoluteFill, styles.backgroundVideo]}
        player={backgroundVideo}
        contentFit="cover"
        nativeControls={false}
        surfaceType={Platform.OS === 'android' ? 'textureView' : undefined}
        pointerEvents="none"
        allowsVideoFrameAnalysis={false}
      />
      <LinearGradient
        colors={['rgba(13, 14, 31, 0.68)', 'rgba(8, 9, 20, 0.74)', 'rgba(7, 8, 16, 0.80)']}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View
        pointerEvents="none"
        style={[styles.videoColorWash, { backgroundColor: backgroundTintColor }]}
      />
      <View pointerEvents="none" style={styles.neonOrbTop} />
      <View pointerEvents="none" style={styles.neonOrbBottom} />

      <ScrollView
        contentContainerStyle={styles.page}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topBar}>
          <View style={styles.brand}>
            <View style={styles.brandMark}><Text style={styles.brandMarkText}>?</Text></View>
            <View>
              <Text style={styles.brandTitle}>MY KNOWLEDGE</Text>
              <Text style={styles.brandSub}>TEST YOUR LIMITS</Text>
            </View>
          </View>
          <View style={styles.topActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={stats.voiceEnabled ? 'Mute voice' : 'Unmute voice'}
              onPress={() => toggleVoice(!stats.voiceEnabled)}
              style={styles.iconButton}
            >
              <Text style={styles.iconButtonText}>{stats.voiceEnabled ? '🔊' : '🔇'}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={musicStatus.playing ? 'Pause background music' : 'Play background music'}
              onPress={toggleMusic}
              style={styles.iconButton}
            >
              <Text style={styles.iconButtonText}>{musicStatus.playing ? '🎶' : '🎵'}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open settings"
              onPress={() => { setNotice(null); setModal('settings'); }}
              disabled={screen === 'play'}
              style={styles.iconButton}
            >
              <Text style={styles.iconButtonText}>⚙️</Text>
            </Pressable>
          </View>
        </View>

        {notice && (
          <Pressable accessibilityRole="button" onPress={() => setNotice(null)} style={styles.notice}>
            <Text style={styles.noticeText}>{notice}</Text>
            <Text style={styles.noticeDismiss}>×</Text>
          </Pressable>
        )}

        {loading ? (
          <View style={styles.loadingCard}>
            <Text style={styles.loadingIcon}>⚡</Text>
            <Text style={styles.loadingTitle}>GETTING READY</Text>
            <Text style={styles.mutedText}>Loading your saved quiz progress…</Text>
          </View>
        ) : screen === 'play' && currentQuestion ? (
          <Animated.View style={[styles.gameContent, { opacity: slideIn.interpolate({ inputRange: [0, 18], outputRange: [1, 0.4] }), transform: [{ translateX: slideIn }] }]}>
            <View style={styles.gameMeta}>
              <View style={styles.counterPill}>
                <Text style={styles.counterText}>QUESTION {questionIndex + 1} <Text style={styles.counterMuted}>/ {SESSION_LENGTH}</Text></Text>
              </View>
              <View style={styles.liveScore}>
                <Text style={styles.scoreBolt}>⚡</Text>
                <Text style={styles.liveScoreText}>{score.toLocaleString()}</Text>
              </View>
            </View>

            <View style={styles.timerRow}>
              <Text style={styles.timerCaption}>TIME LEFT</Text>
              <Text style={[styles.timerDigits, secondsLeft <= 5 && styles.timerUrgent]}>{`00:${String(secondsLeft).padStart(2, '0')}`}</Text>
            </View>
            <View style={styles.timerTrack}>
              <Animated.View style={[styles.timerFill, { width: countdownWidth, backgroundColor: countdownColor }]} />
            </View>

            <View style={styles.questionCard}>
              <View style={styles.questionCategory}>
                <Text style={styles.categoryIcon}>{currentQuestion.emoji}</Text>
                <Text style={styles.questionCategoryText}>{currentQuestion.category.toUpperCase()}</Text>
              </View>
              <Text style={styles.questionText}>{currentQuestion.prompt}</Text>
              <View style={styles.cardFooter}>
                <Text style={styles.cardFooterText}>PICK THE RIGHT ANSWER</Text>
                <Text style={styles.cardFooterNumber}>{String(questionIndex + 1).padStart(2, '0')}</Text>
              </View>
            </View>

            <View style={styles.optionsList}>
              {currentQuestion.options.map((option, index) => {
                const isCorrect = feedback !== null && index === currentQuestion.correctIndex;
                const isWrongChoice = feedback?.selectedIndex === index && !feedback.correct;
                const isHidden = eliminatedOptions.includes(index) && feedback === null;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: Boolean(feedback) || isHidden }}
                    disabled={Boolean(feedback) || isHidden}
                    key={`${currentQuestion.id}-${index}`}
                    onPress={() => submitAnswer(index)}
                    style={({ pressed }) => [
                      styles.optionButton,
                      isCorrect && styles.optionCorrect,
                      isWrongChoice && styles.optionWrong,
                      isHidden && styles.optionHidden,
                      pressed && !feedback && !isHidden && styles.optionPressed,
                    ]}
                  >
                    <View style={[
                      styles.optionLetter,
                      isCorrect && styles.optionLetterCorrect,
                      isWrongChoice && styles.optionLetterWrong,
                    ]}>
                      <Text style={[
                        styles.optionLetterText,
                        (isCorrect || isWrongChoice) && styles.optionLetterTextActive,
                      ]}>{OPTION_LETTERS[index]}</Text>
                    </View>
                    <Text style={[
                      styles.optionText,
                      isCorrect && styles.optionTextCorrect,
                      isWrongChoice && styles.optionTextWrong,
                    ]}>{isHidden ? ' ' : option}</Text>
                    <Text style={styles.optionChevron}>
                      {isCorrect ? '✓' : isWrongChoice ? '×' : ''}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.gameBottom}>
              <Text style={styles.feedbackText}>
                {feedback
                  ? feedback.selectedIndex === null
                    ? 'TIME’S UP!'
                    : feedback.correct
                      ? 'NAILED IT! ✨'
                      : 'NOT THIS TIME'
                  : eliminatedOptions.length > 0
                    ? 'Two wrong answers removed'
                    : '10 questions. One brilliant brain.'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Use a hint"
                disabled={Boolean(feedback) || eliminatedOptions.length > 0}
                onPress={useHint}
                style={({ pressed }) => [
                  styles.hintButton,
                  (feedback || eliminatedOptions.length > 0) && styles.buttonDisabled,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.hintIcon}>💡</Text>
                <Text style={styles.hintText}>
                  {stats.vip || devVip ? 'HINT · ∞' : `HINT · ${stats.hints} / 🪙 ${stats.coins}`}
                </Text>
              </Pressable>
            </View>
            {questionNotice && <Text style={styles.inlineNotice}>{questionNotice}</Text>}
          </Animated.View>
        ) : screen === 'result' ? (
          <View style={styles.resultContent}>
            <LinearGradient colors={['#1E2243', '#121529']} style={styles.resultCard}>
              <Text style={styles.resultEmoji}>{correctInSession >= 7 ? '🏆' : correctInSession >= 4 ? '🔥' : '🚀'}</Text>
              <Text style={styles.eyebrow}>RUN COMPLETE</Text>
              <Text style={styles.resultTitle}>{correctInSession >= 7 ? 'BRAIN ON FIRE!' : 'NICE WORK!'}</Text>
              <Text style={styles.resultScore}>{score.toLocaleString()}</Text>
              <Text style={styles.resultScoreCaption}>POINTS THIS ROUND</Text>
              <View style={styles.resultStats}>
                <StatTile label="CORRECT" value={`${correctInSession}/10`} />
                <StatTile label="NEW STREAK" value={`${stats.streak} 🔥`} accent="#FFCE69" />
              </View>
            </LinearGradient>
            <ActionButton label="PLAY ANOTHER ROUND  →" onPress={startSession} disabled={preparing} />
            <ActionButton label="VISIT THE SHOP" onPress={() => setModal('shop')} variant="secondary" />
            <ActionButton label="BACK TO HOME" onPress={() => { setScreen('home'); setQuestionNotice(null); }} variant="ghost" />
          </View>
        ) : (
          <View style={styles.homeContent}>
            <View style={styles.hero}>
              <View style={styles.liveBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.liveBadgeText}>THE QUICK-FIRE QUIZ</Text>
              </View>
              <Text style={styles.heroTitle}>HOW MUCH{'\n'}DO YOU <Text style={styles.heroHighlight}>KNOW?</Text></Text>
              <Text style={styles.heroCaption}>10 questions. 15 seconds each. Let’s see what you’ve got.</Text>
            </View>

            <View style={styles.streakCard}>
              <LinearGradient colors={['#25203D', '#17172B']} style={styles.streakGradient}>
                <View style={styles.streakFlame}><Text style={styles.streakFlameText}>🔥</Text></View>
                <View style={styles.streakCopy}>
                  <Text style={styles.streakValue}>{stats.streak} DAY STREAK</Text>
                  <Text style={styles.streakCaption}>{stats.streakFreezes} streak freeze{stats.streakFreezes === 1 ? '' : 's'} ready</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open shop for streak freezes"
                  onPress={() => setModal('shop')}
                  style={styles.freezePlus}
                >
                  <Text style={styles.freezePlusText}>＋</Text>
                </Pressable>
              </LinearGradient>
            </View>

            <View style={styles.statsPanel}>
              <View style={styles.statsPanelHeader}>
                <Text style={styles.sectionTitle}>YOUR PROGRESS</Text>
                <Text style={styles.xpBadge}>⚡ {stats.totalXp.toLocaleString()} XP</Text>
              </View>
              <View style={styles.statsGrid}>
                <StatTile label="BEST SCORE" value={stats.highScore.toLocaleString()} />
                <StatTile label="ACCURACY" value={`${accuracy}%`} accent="#7AEAFF" />
                <StatTile label="ANSWERED" value={stats.questionsAnswered.toLocaleString()} accent="#FF9DEB" />
                <StatTile label="COINS" value={`🪙 ${stats.coins}`} accent="#FFD36A" />
              </View>
            </View>

            <View style={styles.quizBankRow}>
              <View>
                <Text style={styles.bankCount}>{BUILT_IN_QUESTION_COUNT}+</Text>
                <Text style={styles.bankLabel}>BUILT-IN QUESTIONS</Text>
              </View>
              <View style={styles.bankDivider} />
              <View>
                <Text style={styles.bankCount}>7</Text>
                <Text style={styles.bankLabel}>TOPIC ZONES</Text>
              </View>
              <View style={styles.bankDivider} />
              <View>
                <Text style={styles.bankCount}>10</Text>
                <Text style={styles.bankLabel}>PER ROUND</Text>
              </View>
            </View>

            <ActionButton
              label={preparing ? 'BUILDING YOUR ROUND…' : 'START 10 QUESTION RUN  →'}
              onPress={startSession}
              disabled={preparing}
            />
            <View style={styles.homeSecondaryActions}>
              <ActionButton label="🛍️  SHOP & VIP" onPress={() => { setNotice(null); setModal('shop'); }} variant="secondary" compact />
              <ActionButton label="⚙️  SETTINGS" onPress={() => { setNotice(null); setModal('settings'); }} variant="ghost" compact />
            </View>
            <Text style={styles.footerCopy}>Fresh rounds online · Saved questions offline · Made for curious minds</Text>
          </View>
        )}
      </ScrollView>

      <Modal
        animationType="slide"
        transparent
        visible={modal !== null}
        onRequestClose={closeModal}
      >
        <View style={styles.modalScrim}>
          <Pressable accessibilityLabel="Close dialog" onPress={closeModal} style={StyleSheet.absoluteFill} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalEyebrow}>{confirmReset ? 'THIS CANNOT BE UNDONE' : modal === 'shop' ? 'POWER UP YOUR GAME' : 'YOUR GAME, YOUR RULES'}</Text>
                <Text style={styles.modalTitle}>{confirmReset ? 'RESET DATA?' : modal === 'shop' ? 'SHOP & VIP' : 'SETTINGS'}</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={closeModal} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>×</Text>
              </Pressable>
            </View>

            <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent} showsVerticalScrollIndicator={false}>
              {confirmReset ? (
                <View style={styles.resetConfirm}>
                  <Text style={styles.resetConfirmIcon}>🧹</Text>
                  <Text style={styles.resetConfirmTitle}>Start fresh?</Text>
                  <Text style={styles.resetConfirmCopy}>
                    This removes saved progress, streaks, hints, and cached questions from this device. Store subscriptions are not affected.
                  </Text>
                  <ActionButton label="KEEP MY DATA" onPress={() => setConfirmReset(false)} variant="secondary" />
                  <ActionButton label="YES, RESET LOCAL DATA" onPress={confirmResetData} variant="danger" />
                </View>
              ) : modal === 'shop' ? (
                <>
                  <LinearGradient colors={['#332853', '#1C1C35']} style={styles.vipCard}>
                    <View style={styles.vipCardTop}>
                      <Text style={styles.vipIcon}>👑</Text>
                      <View style={styles.vipLabel}><Text style={styles.vipLabelText}>THE ALL-ACCESS PASS</Text></View>
                    </View>
                    <Text style={styles.vipTitle}>VIP PASS</Text>
                    <Text style={styles.vipDescription}>No ads. Unlimited hints. Double XP on every run.</Text>
                    <View style={styles.priceAction}>
                      <Text style={styles.priceText}>$2.99<Text style={styles.pricePeriod}> / month</Text></Text>
                      <Pressable accessibilityRole="button" onPress={() => buyProduct('vip_monthly')} style={styles.vipBuyButton}>
                        <Text style={styles.vipBuyText}>{stats.vip || devVip ? 'ACTIVE' : 'UNLOCK VIP'}</Text>
                      </Pressable>
                    </View>
                  </LinearGradient>

                  <Text style={styles.shopSectionTitle}>QUICK BOOSTS</Text>
                  <View style={styles.productCard}>
                    <View style={styles.productIcon}><Text style={styles.productEmoji}>💡</Text></View>
                    <View style={styles.productCopy}>
                      <Text style={styles.productName}>HINT PACK</Text>
                      <Text style={styles.productDescription}>10 extra hints for tricky rounds</Text>
                    </View>
                    <Pressable accessibilityRole="button" onPress={() => buyProduct('hint_pack_10')} style={styles.productBuy}>
                      <Text style={styles.productPrice}>$0.99</Text>
                    </Pressable>
                  </View>
                  <View style={styles.productCard}>
                    <View style={styles.productIcon}><Text style={styles.productEmoji}>🧊</Text></View>
                    <View style={styles.productCopy}>
                      <Text style={styles.productName}>STREAK FREEZE</Text>
                      <Text style={styles.productDescription}>Protect one missed day</Text>
                    </View>
                    <Pressable accessibilityRole="button" onPress={() => buyProduct('streak_freeze')} style={styles.productBuy}>
                      <Text style={styles.productPrice}>$1.99</Text>
                    </Pressable>
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setNotice('Rewarded ad placeholder: connect AdMob here and grant +1 hint only after the ad completes.')}
                    style={styles.adButton}
                  >
                    <Text style={styles.adIcon}>▶</Text>
                    <Text style={styles.adButtonText}>WATCH AD FOR +1 FREE HINT</Text>
                    <Text style={styles.adComingSoon}>AD</Text>
                  </Pressable>

                  {__DEV__ && (
                    <View style={styles.devToggleCard}>
                      <View style={styles.settingCopy}>
                        <Text style={styles.settingTitle}>Test VIP access</Text>
                        <Text style={styles.settingCaption}>Developer-only billing preview</Text>
                      </View>
                      <Switch
                        accessibilityLabel="Toggle developer VIP preview"
                        value={testBilling}
                        onValueChange={handleDevVipToggle}
                        trackColor={{ false: '#343347', true: '#8CC642' }}
                        thumbColor={testBilling ? '#E6FFBF' : '#C7C7D3'}
                      />
                    </View>
                  )}
                  <Text style={styles.storeFootnote}>
                    {Platform.OS === 'web'
                      ? 'Store purchases are not available in a web browser.'
                      : API_KEY
                        ? 'Secure checkout is provided by Google Play / Apple and RevenueCat.'
                        : 'Billing setup required: add EXPO_PUBLIC_REVENUECAT_API_KEY and configure the product IDs in RevenueCat.'}
                  </Text>
                </>
              ) : (
                <>
                  <SettingRow
                    title="Background music"
                    caption="Loop the Takeoff soundtrack"
                    value={stats.musicEnabled}
                    onValueChange={setMusicEnabled}
                  />
                  <SettingRow
                    title="Question voice"
                    caption="Read questions and answers out loud"
                    value={stats.voiceEnabled}
                    onValueChange={toggleVoice}
                  />
                  <SettingRow
                    title="Game sounds"
                    caption="Countdown ticks and answer sounds"
                    value={stats.soundEnabled}
                    onValueChange={toggleSound}
                  />
                  <View style={styles.settingsInfoCard}>
                    <Text style={styles.settingsInfoIcon}>📊</Text>
                    <View>
                      <Text style={styles.settingTitle}>LOCAL PROGRESS</Text>
                      <Text style={styles.settingCaption}>
                        {stats.questionsAnswered.toLocaleString()} answered · {accuracy}% accuracy · {stats.hints} hints
                      </Text>
                    </View>
                  </View>
                  <ActionButton label="RESTORE PURCHASES" onPress={restorePurchases} variant="secondary" />
                  <ActionButton label="MANAGE GOOGLE PLAY SUBSCRIPTION" onPress={() => openExternalLink(SUBSCRIPTIONS_URL)} variant="ghost" />
                  <Text style={styles.shopSectionTitle}>LEGAL & SUPPORT</Text>
                  <ActionButton label="PRIVACY POLICY ↗" onPress={() => openExternalLink(PRIVACY_URL)} variant="ghost" />
                  <ActionButton label="TERMS OF SERVICE ↗" onPress={() => openExternalLink(TERMS_URL)} variant="ghost" />
                  <ActionButton label="CONTACT SUPPORT ↗" onPress={() => openExternalLink(SUPPORT_URL)} variant="ghost" />
                  <View style={styles.musicCredit}>
                    <Text style={styles.storeFootnote}>Music: “Takeoff” by mla. Converted from OGG to MP3 for cross-platform playback.</Text>
                    <View style={styles.musicCreditLinks}>
                      <Pressable accessibilityRole="link" onPress={() => openExternalLink('https://bgm13.com')}>
                        <Text style={styles.musicCreditLink}>Source: bgm13.com</Text>
                      </Pressable>
                      <Pressable accessibilityRole="link" onPress={() => openExternalLink('https://creativecommons.org/licenses/by/4.0/')}>
                        <Text style={styles.musicCreditLink}>CC BY 4.0</Text>
                      </Pressable>
                    </View>
                  </View>
                  <View style={styles.resetDivider} />
                  <ActionButton label="RESET LOCAL DATA" onPress={handleReset} variant="danger" />
                  <Text style={styles.storeFootnote}>Reset removes this device’s saved stats and cached questions. It does not cancel store subscriptions.</Text>
                </>
              )}
              {notice && (
                <Pressable accessibilityRole="button" onPress={() => setNotice(null)} style={styles.modalNotice}>
                  <Text style={styles.modalNoticeText}>{notice}</Text>
                </Pressable>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
