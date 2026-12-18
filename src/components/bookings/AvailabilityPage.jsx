import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    ArrowLeft,
    ArrowUpRight,
    Check,
    ChevronDown,
    Globe,
    Info,
    Plus,
    X,
} from 'lucide-react';
import { creatorsStorage } from '../../storage/creatorsStorage';
import AddUnavailableModal from './AddUnavailableModal';
import UnsavedChangesModal from './UnsavedChangesModal';
import AvailabilityToast from './AvailabilityToast';
import { parseTimeToMinutes } from './availabilityRules';
import './availability.css';

export { checkBookingSlotConflict } from './availabilityRules';

const TIME_OPTIONS = [
    '7:00 AM',
    '7:30 AM',
    '8:00 AM',
    '8:30 AM',
    '9:00 AM',
    '9:30 AM',
    '10:00 AM',
    '10:30 AM',
    '11:00 AM',
    '11:30 AM',
    '12:00 PM',
    '12:30 PM',
    '1:00 PM',
    '1:30 PM',
    '2:00 PM',
    '2:30 PM',
    '3:00 PM',
    '3:30 PM',
    '4:00 PM',
    '4:30 PM',
    '5:00 PM',
    '5:30 PM',
    '6:00 PM',
    '6:30 PM',
    '7:00 PM',
    '7:30 PM',
    '8:00 PM',
    '8:30 PM',
    '9:00 PM',
    '9:30 PM',
    '10:00 PM',
    '10:30 PM',
    '11:00 PM',
    '11:30 PM',
];

const TIMEZONE_OPTIONS = [
    'Asia/Kolkata (IST)',
    'America/Los_Angeles (PST)',
    'Europe/London (GMT)',
];

const DEFAULT_RULES = {
    timezone: 'Asia/Kolkata (IST)',
    breakMinutes: '15 min',
    noticeHours: '24 hours',
    bookAhead: '30 days ahead',
};

const isTimeInSlots = (label, slots) => {
    const target = parseTimeToMinutes(label);
    return (slots || []).some((slot) => {
        const start = parseTimeToMinutes(slot.start);
        const end = parseTimeToMinutes(slot.end);
        return target >= start && target <= end;
    });
};

const doesRangeOverlapSlots = (startLabel, endLabel, slots) => {
    const startMin = parseTimeToMinutes(startLabel);
    const endMin = parseTimeToMinutes(endLabel);
    return (slots || []).some((slot) => {
        const sStart = parseTimeToMinutes(slot.start);
        const sEnd = parseTimeToMinutes(slot.end);
        return startMin < sEnd && endMin > sStart;
    });
};

const serializeSlots = (dayObj) => {
    if (!dayObj?.enabled || !dayObj.slots?.length) return '';
    return dayObj.slots
        .map((s) => `${s.start}–${s.end}`)
        .sort()
        .join('|');
};

const formatSlotsSummary = (dayObj) => {
    if (!dayObj?.enabled || !dayObj.slots?.length) return 'Unavailable';
    return dayObj.slots.map((s) => `${s.start} – ${s.end}`).join(', ');
};

const formatShortDayList = (dayNames) => {
    const shortMap = {
        Monday: 'Mon',
        Tuesday: 'Tue',
        Wednesday: 'Wed',
        Thursday: 'Thu',
        Friday: 'Fri',
        Saturday: 'Sat',
        Sunday: 'Sun',
    };
    const shorts = dayNames.map((d) => shortMap[d] || d);
    if (shorts.length === 1) return shorts[0];
    if (shorts.length === 2) return `${shorts[0]} and ${shorts[1]}`;
    return `${shorts.slice(0, -1).join(', ')} and ${shorts[shorts.length - 1]}`;
};

const AvailabilityPage = ({
    user,
    initialTab = 'availability',
    onBack,
    onSwitchToPricing,
    onOpenCustomize,
    onNotify,
}) => {
    const [days, setDays] = useState(() => creatorsStorage.getAvailability());
    const [unavailableRanges, setUnavailableRanges] = useState(() =>
        creatorsStorage.getUnavailableDays()
    );
    const [recentRangeId, setRecentRangeId] = useState(null);
    const [rules, setRules] = useState(DEFAULT_RULES);
    const [isDirty, setIsDirty] = useState(false);

    const [toast, setToast] = useState(null);
    const toastTimerRef = useRef(null);

    const [pendingExit, setPendingExit] = useState(null);
    const [draftSlot, setDraftSlot] = useState(null);
    const draftRef = useRef(null);

    const [copyPopover, setCopyPopover] = useState(null);
    const copyRef = useRef(null);

    const [tzOpen, setTzOpen] = useState(false);
    const tzRef = useRef(null);

    const [modalOpen, setModalOpen] = useState(false);

    const [activeTab, setActiveTab] = useState(initialTab);

    useEffect(() => {
        setActiveTab(initialTab);
    }, [initialTab]);

    const upcomingCalls = useMemo(
        () => creatorsStorage.getUpcomingCalls?.() || [],
        []
    );

    const bookingHandle = useMemo(
        () => `creator.link/${user?.username || 'aisha'}`,
        [user?.username]
    );

    const showToast = (message, variant = 'success', durationMs = 3400) => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setToast({ message, variant });
        if (durationMs > 0) {
            toastTimerRef.current = setTimeout(() => setToast(null), durationMs);
        }
    };

    useEffect(() => {
        return () => {
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, []);

    useEffect(() => {
        if (!draftSlot?.picking) return;
        const onPointerDown = (e) => {
            if (draftRef.current && !draftRef.current.contains(e.target)) {
                setDraftSlot((prev) => (prev ? { ...prev, picking: null } : null));
            }
        };
        window.addEventListener('pointerdown', onPointerDown);
        return () => window.removeEventListener('pointerdown', onPointerDown);
    }, [draftSlot?.picking]);

    useEffect(() => {
        if (!copyPopover) return;
        const onPointerDown = (e) => {
            if (copyRef.current && !copyRef.current.contains(e.target)) {
                setCopyPopover(null);
            }
        };
        window.addEventListener('pointerdown', onPointerDown);
        return () => window.removeEventListener('pointerdown', onPointerDown);
    }, [copyPopover]);

    useEffect(() => {
        if (!tzOpen) return;
        const onPointerDown = (e) => {
            if (tzRef.current && !tzRef.current.contains(e.target)) {
                setTzOpen(false);
            }
        };
        window.addEventListener('pointerdown', onPointerDown);
        return () => window.removeEventListener('pointerdown', onPointerDown);
    }, [tzOpen]);

    const markDirty = () => setIsDirty(true);

    const runNavigation = (reason) => {
        if (reason === 'tab') {
            setActiveTab('pricing');
            onSwitchToPricing?.();
        } else {
            onBack?.();
        }
    };

    const requestNavigation = (reason) => {
        if (!isDirty) {
            runNavigation(reason);
            return;
        }
        setPendingExit({ reason });
    };

    const handleDiscardAndExit = () => {
        const reason = pendingExit?.reason || 'leave';
        setDays(creatorsStorage.getAvailability());
        setUnavailableRanges(creatorsStorage.getUnavailableDays());
        setRules(DEFAULT_RULES);
        setIsDirty(false);
        setPendingExit(null);
        runNavigation(reason);
    };

    const persistAvailability = () => {
        creatorsStorage.saveAvailability(days);
        creatorsStorage.saveUnavailableDays(unavailableRanges);
        window.dispatchEvent(new Event('creators:bookings-updated'));
        setIsDirty(false);
        showToast('Changes saved · Your booking page is updated', 'success');
        onNotify?.('Availability updated');
    };

    const handleSaveAndExit = () => {
        const reason = pendingExit?.reason || 'leave';
        persistAvailability();
        setPendingExit(null);
        runNavigation(reason);
    };

    const toggleDay = (dayName) => {
        setDays((prev) =>
            prev.map((d) => {
                if (d.day !== dayName) return d;
                const nextEnabled = !d.enabled;
                return {
                    ...d,
                    enabled: nextEnabled,
                    slots:
                        nextEnabled && d.slots.length === 0
                            ? [{ id: `${dayName.toLowerCase()}-1`, start: '10:00 AM', end: '2:00 PM' }]
                            : d.slots,
                };
            })
        );
        if (draftSlot?.day === dayName) setDraftSlot(null);
        markDirty();
    };

    const openDraftForDay = (dayName) => {
        const dayObj = days.find((d) => d.day === dayName);
        const existingSlots = dayObj?.slots || [];

        const defaultStart =
            TIME_OPTIONS.find(
                (t) =>
                    !isTimeInSlots(t, existingSlots) &&
                    parseTimeToMinutes(t) >= parseTimeToMinutes('6:00 PM')
            ) ||
            TIME_OPTIONS.find((t) => !isTimeInSlots(t, existingSlots)) ||
            '7:00 PM';

        const startMin = parseTimeToMinutes(defaultStart);
        const defaultEnd =
            TIME_OPTIONS.find(
                (t) =>
                    parseTimeToMinutes(t) >= startMin + 120 &&
                    !doesRangeOverlapSlots(defaultStart, t, existingSlots)
            ) ||
            TIME_OPTIONS.find(
                (t) =>
                    parseTimeToMinutes(t) > startMin &&
                    !doesRangeOverlapSlots(defaultStart, t, existingSlots)
            ) ||
            TIME_OPTIONS[Math.min(TIME_OPTIONS.indexOf(defaultStart) + 2, TIME_OPTIONS.length - 1)] ||
            '9:00 PM';

        setDays((prev) =>
            prev.map((d) => (d.day === dayName ? { ...d, enabled: true } : d))
        );
        setDraftSlot({
            day: dayName,
            start: defaultStart,
            end: defaultEnd,
            picking: 'start',
        });
    };

    const confirmDraftSlot = () => {
        if (!draftSlot) return;
        const draftStart = parseTimeToMinutes(draftSlot.start);
        const draftEnd = parseTimeToMinutes(draftSlot.end);
        if (draftEnd <= draftStart) {
            showToast('End time must be after start time', 'success');
            return;
        }

        const dayObj = days.find((d) => d.day === draftSlot.day);
        if (doesRangeOverlapSlots(draftSlot.start, draftSlot.end, dayObj?.slots || [])) {
            showToast('That range overlaps with an existing time slot', 'success');
            return;
        }

        setDays((prev) =>
            prev.map((d) => {
                if (d.day !== draftSlot.day) return d;
                return {
                    ...d,
                    enabled: true,
                    slots: [
                        ...d.slots,
                        {
                            id: `${draftSlot.day.toLowerCase()}-${Date.now()}`,
                            start: draftSlot.start,
                            end: draftSlot.end,
                        },
                    ],
                };
            })
        );
        setDraftSlot(null);
        markDirty();
    };

    const removeSlot = (dayName, slotId) => {
        setDays((prev) =>
            prev.map((d) => {
                if (d.day !== dayName) return d;
                const remaining = d.slots.filter((s) => s.id !== slotId);
                return { ...d, slots: remaining, enabled: remaining.length > 0 };
            })
        );
        markDirty();
    };

    const openCopyPopover = (sourceDay) => {
        if (copyPopover?.sourceDay === sourceDay) {
            setCopyPopover(null);
            return;
        }

        setCopyPopover({
            sourceDay,
            selectedTargets: [],
        });
    };

    const toggleCopyTarget = (targetDay) => {
        setCopyPopover((prev) => {
            if (!prev) return null;
            const exists = prev.selectedTargets.includes(targetDay);
            return {
                ...prev,
                selectedTargets: exists
                    ? prev.selectedTargets.filter((d) => d !== targetDay)
                    : [...prev.selectedTargets, targetDay],
            };
        });
    };

    const applyCopyPopover = () => {
        if (!copyPopover || copyPopover.selectedTargets.length === 0) return;
        const { sourceDay, selectedTargets } = copyPopover;
        const source = days.find((d) => d.day === sourceDay);
        if (!source) return;

        setDays((prev) =>
            prev.map((d) => {
                if (!selectedTargets.includes(d.day)) return d;
                return {
                    ...d,
                    enabled: source.enabled && source.slots.length > 0,
                    slots: source.slots.map((s, idx) => ({
                        ...s,
                        id: `${d.day.toLowerCase()}-copy-${Date.now()}-${idx}`,
                    })),
                };
            })
        );

        const count = selectedTargets.length;
        setCopyPopover(null);
        markDirty();
        showToast(
            count === 1
                ? `Copied ${sourceDay}’s hours to ${selectedTargets[0]}`
                : `Copied ${sourceDay}’s hours to ${count} days`,
            'success'
        );
    };

    const handleRemoveUnavailable = (id) => {
        setUnavailableRanges((prev) => prev.filter((item) => item.id !== id));
        if (recentRangeId === id) setRecentRangeId(null);
        markDirty();
    };

    const handleSaveAvailability = () => {
        persistAvailability();
    };

    const handleCopyBookingLink = async () => {
        try {
            await navigator.clipboard?.writeText(`https://${bookingHandle}`);
            showToast(`Copied ${bookingHandle}`, 'success');
        } catch {
            showToast(bookingHandle, 'success');
        }
    };

    const activeCopySource = copyPopover
        ? days.find((d) => d.day === copyPopover.sourceDay)
        : null;
    const activeCopySig = activeCopySource ? serializeSlots(activeCopySource) : '';
    const sameHoursDays = copyPopover
        ? days
            .filter(
                (d) =>
                    d.day !== copyPopover.sourceDay &&
                    serializeSlots(d) === activeCopySig
            )
            .map((d) => d.day)
        : [];
    const selectedCopyCount = copyPopover?.selectedTargets.length || 0;
    const copySubmitLabel =
        selectedCopyCount === 1
            ? `Copy to ${copyPopover.selectedTargets[0]}`
            : `Copy to ${selectedCopyCount} days`;

    return (
        <div className="av-page">
            <button
                type="button"
                className="av-back-btn"
                onClick={() => requestNavigation('leave')}
            >
                <ArrowLeft size={14} />
                <span>Bookings</span>
            </button>

            <div className="av-topbar">
                <div>
                    <h1 className="av-title">Availability</h1>
                    <p className="av-subtitle">
                        Set when people can book you, and what your calls cost.
                    </p>
                </div>

                <div className="av-topbar-actions">
                    <div className="av-tz-wrap" ref={tzRef}>
                        <button
                            type="button"
                            aria-label="Timezone"
                            aria-expanded={tzOpen}
                            className="av-timezone-select"
                            onClick={() => setTzOpen((prev) => !prev)}
                        >
                            <Globe size={14} color="#5F5F69" strokeWidth={1.8} style={{ flexShrink: 0 }} />
                            <span className="av-tz-label">{rules.timezone}</span>
                            <ChevronDown size={12} color="#5F5F69" strokeWidth={2} style={{ flexShrink: 0 }} />
                        </button>

                        {tzOpen && (
                            <div className="av-tz-menu" role="listbox">
                                {TIMEZONE_OPTIONS.map((tz) => {
                                    const selected = rules.timezone === tz;
                                    return (
                                        <button
                                            key={tz}
                                            type="button"
                                            role="option"
                                            aria-selected={selected}
                                            className={`av-tz-option ${selected ? 'is-selected' : ''}`}
                                            onClick={() => {
                                                setRules((r) => ({ ...r, timezone: tz }));
                                                setTzOpen(false);
                                                markDirty();
                                            }}
                                        >
                                            <span>{tz}</span>
                                            {selected && <Check size={12} color="#18171D" strokeWidth={2.2} />}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        className={`av-save-btn ${isDirty ? 'is-dirty' : ''}`}
                        disabled={!isDirty}
                        onClick={handleSaveAvailability}
                    >
                        Save availability
                    </button>
                </div>
            </div>

            <div className="bk-pill-toggle" role="tablist" aria-label="Availability and Pricing">
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'availability'}
                    className={`bk-pill-btn ${activeTab === 'availability' ? 'is-active' : ''}`}
                    onClick={() => setActiveTab('availability')}
                >
                    Availability
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'pricing'}
                    className={`bk-pill-btn ${activeTab === 'pricing' ? 'is-active' : ''}`}
                    onClick={() => setActiveTab('pricing')}
                >
                    Pricing
                </button>
            </div>

            {activeTab === 'pricing' ? (
                <section className="bk-pricing-stub" aria-label="Pricing under development">
                    <span className="bk-pricing-badge">Under development</span>
                    <h2 style={{ margin: '12px 0 6px', fontSize: 20, fontWeight: 600, color: '#18171D' }}>
                        Call Pricing &amp; Packages
                    </h2>
                    <p style={{ margin: 0, fontSize: 14, color: '#5F5F69', maxWidth: 460, marginInline: 'auto' }}>
                        Custom video/voice rates, bundle tiers, and brand negotiation rules are yet to be developed.
                    </p>
                </section>
            ) : (
                <div className="av-grid">
                    <section className="av-card" aria-label="Weekly hours">
                        <h2 className="av-card-title">Weekly hours</h2>
                        <p className="av-card-desc">
                            Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.
                        </p>

                        <div className="av-days-list">
                            {days.map((dayObj) => {
                                const daySlots = dayObj.slots || [];
                                const isDraftHere = draftSlot?.day === dayObj.day;
                                const isCopyOpenHere = copyPopover?.sourceDay === dayObj.day;

                                return (
                                    <div className="av-day-row" key={dayObj.day}>
                                        <label className="av-day-toggle">
                                            <input
                                                type="checkbox"
                                                checked={dayObj.enabled}
                                                onChange={() => toggleDay(dayObj.day)}
                                            />
                                            <span>{dayObj.day}</span>
                                        </label>

                                        <div className="av-slots-wrap">
                                            {dayObj.enabled ? (
                                                <>
                                                    {daySlots.map((slot) => (
                                                        <div key={slot.id} className="av-slot-pill">
                                                            <span>
                                                                {slot.start} – {slot.end}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                className="av-slot-remove"
                                                                aria-label={`Remove ${slot.start} – ${slot.end}`}
                                                                onClick={() => removeSlot(dayObj.day, slot.id)}
                                                            >
                                                                <X size={12} />
                                                            </button>
                                                        </div>
                                                    ))}

                                                    {!isDraftHere && (
                                                        <button
                                                            type="button"
                                                            className="av-add-slot-btn"
                                                            aria-label={`Add slot on ${dayObj.day}`}
                                                            onClick={() => openDraftForDay(dayObj.day)}
                                                        >
                                                            <Plus size={13} />
                                                        </button>
                                                    )}

                                                    {isDraftHere && (
                                                        <div className="av-draft-block" ref={draftRef}>
                                                            <button
                                                                type="button"
                                                                className="av-draft-trigger"
                                                                onClick={() =>
                                                                    setDraftSlot((prev) => ({
                                                                        ...prev,
                                                                        picking: prev.picking === 'start' ? null : 'start',
                                                                    }))
                                                                }
                                                            >
                                                                <span>{draftSlot.start}</span>
                                                                <ChevronDown size={12} />
                                                            </button>

                                                            <span style={{ fontSize: 12, color: '#6c6c77' }}>–</span>

                                                            <button
                                                                type="button"
                                                                className="av-draft-trigger"
                                                                onClick={() =>
                                                                    setDraftSlot((prev) => ({
                                                                        ...prev,
                                                                        picking: prev.picking === 'end' ? null : 'end',
                                                                    }))
                                                                }
                                                            >
                                                                <span>{draftSlot.end}</span>
                                                                <ChevronDown size={12} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="av-draft-confirm"
                                                                aria-label="Confirm time slot"
                                                                onClick={confirmDraftSlot}
                                                            >
                                                                <Check size={13} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="av-draft-cancel"
                                                                aria-label="Cancel time slot"
                                                                onClick={() => setDraftSlot(null)}
                                                            >
                                                                <X size={13} />
                                                            </button>

                                                            {draftSlot.picking && (
                                                                <div className="av-time-popover" role="listbox">
                                                                    <div className="av-time-options-scroll">
                                                                        {TIME_OPTIONS.map((t) => {
                                                                            const activeValue =
                                                                                draftSlot.picking === 'start'
                                                                                    ? draftSlot.start
                                                                                    : draftSlot.end;
                                                                            const selected = activeValue === t;
                                                                            const inUse = !selected && isTimeInSlots(t, daySlots);
                                                                            const invalidEnd =
                                                                                draftSlot.picking === 'end' &&
                                                                                parseTimeToMinutes(t) <=
                                                                                parseTimeToMinutes(draftSlot.start);
                                                                            const disabled = inUse || invalidEnd;

                                                                            return (
                                                                                <button
                                                                                    key={t}
                                                                                    type="button"
                                                                                    role="option"
                                                                                    aria-selected={selected}
                                                                                    disabled={disabled}
                                                                                    className={`av-time-opt ${selected ? 'is-selected' : ''}`}
                                                                                    onClick={() =>
                                                                                        setDraftSlot((prev) => {
                                                                                            if (!prev) return null;
                                                                                            if (prev.picking === 'start') {
                                                                                                const nextStartMin = parseTimeToMinutes(t);
                                                                                                const nextEnd =
                                                                                                    parseTimeToMinutes(prev.end) <= nextStartMin
                                                                                                        ? TIME_OPTIONS.find(
                                                                                                            (opt) =>
                                                                                                                parseTimeToMinutes(opt) >
                                                                                                                nextStartMin
                                                                                                        ) || prev.end
                                                                                                        : prev.end;
                                                                                                return {
                                                                                                    ...prev,
                                                                                                    start: t,
                                                                                                    end: nextEnd,
                                                                                                    picking: null,
                                                                                                };
                                                                                            }
                                                                                            return { ...prev, end: t, picking: null };
                                                                                        })
                                                                                    }
                                                                                >
                                                                                    <span>{t}</span>
                                                                                    {inUse ? (
                                                                                        <span className="av-time-in-use">In use</span>
                                                                                    ) : selected ? (
                                                                                        <Check size={12} color="#18171D" strokeWidth={2.2} />
                                                                                    ) : null}
                                                                                </button>
                                                                            );
                                                                        })}
                                                                    </div>

                                                                    <div className="av-time-popover-divider" />
                                                                    <div className="av-time-popover-note">
                                                                        Times already in your hours are greyed out.
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </>
                                            ) : (
                                                <span className="av-unavailable-label">Unavailable</span>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            className={`av-copy-btn ${isCopyOpenHere ? 'is-open' : ''}`}
                                            onClick={() => openCopyPopover(dayObj.day)}
                                        >
                                            Copy
                                        </button>

                                        {isCopyOpenHere && (
                                            <div className="av-copy-popover" ref={copyRef} role="dialog">
                                                <div className="av-copy-title">
                                                    Copy {dayObj.day}’s hours to
                                                </div>
                                                <div className="av-copy-summary">
                                                    {formatSlotsSummary(dayObj)}
                                                </div>

                                                {sameHoursDays.length > 0 && (
                                                    <div className="av-copy-note">
                                                        {formatShortDayList(sameHoursDays)} already have these hours — nothing to copy there.
                                                    </div>
                                                )}

                                                <div className="av-copy-list">
                                                    {days
                                                        .filter((target) => target.day !== dayObj.day)
                                                        .map((target) => {
                                                            const isSame = serializeSlots(target) === activeCopySig;
                                                            const isChecked =
                                                                !isSame &&
                                                                copyPopover.selectedTargets.includes(target.day);
                                                            const turnsOn = !target.enabled && dayObj.enabled;

                                                            return (
                                                                <button
                                                                    key={target.day}
                                                                    type="button"
                                                                    disabled={isSame}
                                                                    className="av-copy-opt"
                                                                    onClick={() => toggleCopyTarget(target.day)}
                                                                >
                                                                    <span
                                                                        className={`av-copy-cb ${isSame
                                                                            ? 'is-same'
                                                                            : isChecked
                                                                                ? 'is-checked'
                                                                                : ''
                                                                            }`}
                                                                    >
                                                                        {(isChecked || isSame) && (
                                                                            <Check size={12} strokeWidth={2.5} />
                                                                        )}
                                                                    </span>
                                                                    <span
                                                                        className={`av-copy-day-name ${isSame ? 'is-same' : ''
                                                                            }`}
                                                                    >
                                                                        {target.day}
                                                                    </span>
                                                                    {isSame ? (
                                                                        <span className="av-copy-tag">Same hours</span>
                                                                    ) : turnsOn ? (
                                                                        <span className="av-copy-tag">Turns it on</span>
                                                                    ) : null}
                                                                </button>
                                                            );
                                                        })}
                                                </div>

                                                <p className="av-copy-footnote">
                                                    Replaces the hours on the days you pick.
                                                </p>

                                                <div className="av-copy-actions">
                                                    <button
                                                        type="button"
                                                        className="av-copy-cancel"
                                                        onClick={() => setCopyPopover(null)}
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="av-copy-submit"
                                                        disabled={selectedCopyCount === 0}
                                                        onClick={applyCopyPopover}
                                                    >
                                                        {copySubmitLabel}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="av-note-banner">
                            <Info size={16} style={{ flexShrink: 0 }} />
                            <span>
                                Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.
                            </span>
                        </div>
                    </section>

                    <div className="av-side-stack">
                        <section className="av-card" aria-label="Unavailable days">
                            <h2 className="av-card-title">Unavailable days</h2>
                            <p className="av-card-desc">
                                No one can book you on these days. If your AI agent is on, it still takes brand calls.
                            </p>

                            {unavailableRanges.map((item) => (
                                <div
                                    className={`av-unavail-item ${recentRangeId === item.id ? 'is-recent' : ''}`}
                                    key={item.id}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                                        <div className="av-unavail-date">
                                            <span>OCT</span>
                                            <strong>
                                                {item.startDate.slice(-2)}–{item.endDate.slice(-2)}
                                            </strong>
                                        </div>
                                        <div className="av-unavail-meta">
                                            <div className="av-unavail-title">{item.note}</div>
                                            <div className="av-unavail-sub">Unavailable all day</div>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        className="av-slot-remove"
                                        aria-label={`Remove ${item.note}`}
                                        onClick={() => handleRemoveUnavailable(item.id)}
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}

                            <button
                                type="button"
                                className="av-outline-btn"
                                onClick={() => setModalOpen(true)}
                            >
                                Add unavailable days
                            </button>
                        </section>

                        <section className="av-card" aria-label="Booking rules">
                            <h2 className="av-card-title">Booking rules</h2>
                            <p className="av-card-desc">
                                Recommended settings — most creators keep these.
                            </p>

                            <div className="av-rules-list">
                                <label className="av-rule-row">
                                    <span>Break between calls</span>
                                    <select
                                        value={rules.breakMinutes}
                                        onChange={(e) => {
                                            setRules((r) => ({ ...r, breakMinutes: e.target.value }));
                                            markDirty();
                                        }}
                                    >
                                        <option value="0 min">0 min</option>
                                        <option value="15 min">15 min</option>
                                        <option value="30 min">30 min</option>
                                    </select>
                                </label>

                                <label className="av-rule-row">
                                    <span>Notice before a booking</span>
                                    <select
                                        value={rules.noticeHours}
                                        onChange={(e) => {
                                            setRules((r) => ({ ...r, noticeHours: e.target.value }));
                                            markDirty();
                                        }}
                                    >
                                        <option value="12 hours">12 hours</option>
                                        <option value="24 hours">24 hours</option>
                                        <option value="48 hours">48 hours</option>
                                    </select>
                                </label>

                                <label className="av-rule-row">
                                    <span>Book up to</span>
                                    <select
                                        value={rules.bookAhead}
                                        onChange={(e) => {
                                            setRules((r) => ({ ...r, bookAhead: e.target.value }));
                                            markDirty();
                                        }}
                                    >
                                        <option value="14 days ahead">14 days ahead</option>
                                        <option value="30 days ahead">30 days ahead</option>
                                        <option value="60 days ahead">60 days ahead</option>
                                    </select>
                                </label>

                                <button
                                    type="button"
                                    className="av-reset-btn"
                                    onClick={() => {
                                        setRules(DEFAULT_RULES);
                                        markDirty();
                                    }}
                                >
                                    Reset to recommended
                                </button>
                            </div>
                        </section>

                        <section className="av-card" aria-label="Barter collaborations">
                            <h2 className="av-card-title">Barter collaborations</h2>
                            <p className="av-card-desc">
                                Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.
                            </p>
                            <div className="av-barter-bullet">
                                • <strong>Available to you</strong> — under 10,000 Instagram followers.
                            </div>
                            <p className="av-barter-foot">
                                AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.
                            </p>
                        </section>
                    </div>
                </div>
            )}

            <div className="av-floating-bar" role="region" aria-label="Booking page link">
                <span style={{ fontSize: 11.5, color: '#7b7b86' }}>Your booking page</span>
                <strong style={{ fontSize: 12.5, color: '#17171c' }}>{bookingHandle}</strong>
                <button
                    type="button"
                    className="av-floating-copy"
                    onClick={handleCopyBookingLink}
                >
                    Copy
                </button>
                <button
                    type="button"
                    className="av-floating-open"
                    onClick={() => onOpenCustomize?.()}
                >
                    <span>Open</span>
                    <ArrowUpRight size={13} />
                </button>
            </div>

            <AddUnavailableModal
                open={modalOpen}
                existingRanges={unavailableRanges}
                upcomingCalls={upcomingCalls}
                onClose={() => setModalOpen(false)}
                onAddRange={(item) => {
                    setUnavailableRanges((prev) => [...prev, item]);
                    setRecentRangeId(item.id);
                    markDirty();
                    showToast(`Added ${item.note} (${item.startDate} – ${item.endDate})`, 'success');
                }}
            />

            <UnsavedChangesModal
                open={Boolean(pendingExit)}
                reason={pendingExit?.reason || 'leave'}
                onDiscard={handleDiscardAndExit}
                onSaveAndContinue={handleSaveAndExit}
                onStay={() => setPendingExit(null)}
            />

            <AvailabilityToast toast={toast} />
        </div>
    );
};

export default AvailabilityPage;