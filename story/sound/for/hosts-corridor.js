import { mount } from '../mount.js';
import map, { stops } from '../map-hosts-corridor.js';
import aapp_message from '../app/app-message.m4a';
import aapp_moment from '../app/app-moment.m4a';
import aapp_ring from '../app/app-ring.m4a';
import aballpoint_tick_1 from '../out/ballpoint-tick-1.m4a';
import aballpoint_tick_2 from '../out/ballpoint-tick-2.m4a';
import aballpoint_tick_3 from '../out/ballpoint-tick-3.m4a';
import abird_wings_1 from '../out/bird-wings-1.m4a';
import abird_wings_2 from '../out/bird-wings-2.m4a';
import acall_end from '../out/call-end.m4a';
import acall_on from '../out/call-on.m4a';
import acloth_bag_1 from '../out/cloth-bag-1.m4a';
import acloth_flap_1 from '../out/cloth-flap-1.m4a';
import acloth_flap_2 from '../out/cloth-flap-2.m4a';
import acloth_move_1 from '../out/cloth-move-1.m4a';
import acloth_move_2 from '../out/cloth-move-2.m4a';
import acreak_cane_1 from '../out/creak-cane-1.m4a';
import acreak_cane_2 from '../out/creak-cane-2.m4a';
import acreak_cane_3 from '../out/creak-cane-3.m4a';
import acreak_cot_1 from '../out/creak-cot-1.m4a';
import acreak_cot_2 from '../out/creak-cot-2.m4a';
import aday_air from '../out/day-air.m4a';
import aflame_gas_1 from '../out/flame-gas-1.m4a';
import afloor_room from '../out/floor-room.m4a';
import aguitar_body_1 from '../out/guitar-body-1.m4a';
import aguitar_try_1 from '../out/guitar-try-1.m4a';
import aguitar_try_2 from '../out/guitar-try-2.m4a';
import ahouse_dish_1 from '../out/house-dish-1.m4a';
import ahouse_dish_2 from '../out/house-dish-2.m4a';
import ahouse_dish_3 from '../out/house-dish-3.m4a';
import ahouse_door_1 from '../out/house-door-1.m4a';
import ahouse_door_2 from '../out/house-door-2.m4a';
import ahouse_steps_1 from '../out/house-steps-1.m4a';
import ahouse_steps_2 from '../out/house-steps-2.m4a';
import ahouse_tap_1 from '../out/house-tap-1.m4a';
import ahouse_tap_2 from '../out/house-tap-2.m4a';
import ahouse_window_1 from '../out/house-window-1.m4a';
import ahouse_window_2 from '../out/house-window-2.m4a';
import akettle_boil from '../out/kettle-boil.m4a';
import alane_bell_1 from '../out/lane-bell-1.m4a';
import alane_bell_2 from '../out/lane-bell-2.m4a';
import alane_bell_3 from '../out/lane-bell-3.m4a';
import alane_stick_1 from '../out/lane-stick-1.m4a';
import alane_stick_2 from '../out/lane-stick-2.m4a';
import aleaves from '../out/leaves.m4a';
import aline_air from '../out/line-air.m4a';
import amsg_tick_in_1 from '../out/msg-tick-in-1.m4a';
import amsg_tick_in_2 from '../out/msg-tick-in-2.m4a';
import amsg_tick_in_3 from '../out/msg-tick-in-3.m4a';
import amsg_tick_in_4 from '../out/msg-tick-in-4.m4a';
import amsg_tick_in_5 from '../out/msg-tick-in-5.m4a';
import amsg_tick_out_1 from '../out/msg-tick-out-1.m4a';
import amsg_tick_out_2 from '../out/msg-tick-out-2.m4a';
import amsg_tick_out_3 from '../out/msg-tick-out-3.m4a';
import anight_air from '../out/night-air.m4a';
import anight_room from '../out/night-room.m4a';
import apaper_finger from '../out/paper-finger.m4a';
import apaper_land_1 from '../out/paper-land-1.m4a';
import apaper_land_2 from '../out/paper-land-2.m4a';
import apaper_mark_1 from '../out/paper-mark-1.m4a';
import apaper_mark_2 from '../out/paper-mark-2.m4a';
import apaper_slide_1 from '../out/paper-slide-1.m4a';
import apaper_slide_2 from '../out/paper-slide-2.m4a';
import apaper_turn_1 from '../out/paper-turn-1.m4a';
import apaper_turn_2 from '../out/paper-turn-2.m4a';
import apateela_cloth from '../out/pateela-cloth.m4a';
import aphone_buzz_call_1 from '../out/phone-buzz-call-1.m4a';
import aphone_buzz_wood_1 from '../out/phone-buzz-wood-1.m4a';
import aphone_buzz_wood_2 from '../out/phone-buzz-wood-2.m4a';
import aphone_buzz_wood_3 from '../out/phone-buzz-wood-3.m4a';
import arain_tin from '../out/rain-tin.m4a';
import ascooter_1 from '../out/scooter-1.m4a';
import ascooter_2 from '../out/scooter-2.m4a';
import aset_mug_1 from '../out/set-mug-1.m4a';
import aset_phone_1 from '../out/set-phone-1.m4a';
import aset_phone_2 from '../out/set-phone-2.m4a';
import ashutter_1 from '../out/shutter-1.m4a';
import ashutter_2 from '../out/shutter-2.m4a';
import aspoon_glass_1 from '../out/spoon-glass-1.m4a';
import aspoon_glass_2 from '../out/spoon-glass-2.m4a';
import aspoon_ladle_1 from '../out/spoon-ladle-1.m4a';
import aspoon_ladle_2 from '../out/spoon-ladle-2.m4a';
import asteel_heavy_1 from '../out/steel-heavy-1.m4a';
import asteel_heavy_2 from '../out/steel-heavy-2.m4a';
import asteel_lid_1 from '../out/steel-lid-1.m4a';
import asteel_lid_2 from '../out/steel-lid-2.m4a';
import asteel_lid_3 from '../out/steel-lid-3.m4a';
import asteel_set_1 from '../out/steel-set-1.m4a';
import asteel_set_2 from '../out/steel-set-2.m4a';
import asteel_set_3 from '../out/steel-set-3.m4a';
import asteel_set_4 from '../out/steel-set-4.m4a';
import astove from '../out/stove.m4a';
import aswitch_off_1 from '../out/switch-off-1.m4a';
import aswitch_off_2 from '../out/switch-off-2.m4a';
import aswitch_on_1 from '../out/switch-on-1.m4a';
import aswitch_on_2 from '../out/switch-on-2.m4a';
import aswitch_on_3 from '../out/switch-on-3.m4a';
import atank_fill from '../out/tank-fill.m4a';
import athread_a from '../out/thread-a.m4a';
import athread_b from '../out/thread-b.m4a';
import athread_c from '../out/thread-c.m4a';
import athread_d from '../out/thread-d.m4a';
import athread_e from '../out/thread-e.m4a';
import athread_f from '../out/thread-f.m4a';
import athread_rest from '../out/thread-rest.m4a';
import atouch_press_1 from '../out/touch-press-1.m4a';
import atouch_thumb_1 from '../out/touch-thumb-1.m4a';
import atouch_thumb_2 from '../out/touch-thumb-2.m4a';
import atouch_thumb_3 from '../out/touch-thumb-3.m4a';
import atouch_type_1 from '../out/touch-type-1.m4a';
import atouch_type_2 from '../out/touch-type-2.m4a';
import atouch_type_3 from '../out/touch-type-3.m4a';
import atrain_far from '../out/train-far.m4a';
import atube_light_hum from '../out/tube-light-hum.m4a';
import atube_light_start_1 from '../out/tube-light-start-1.m4a';
import atube_light_start_2 from '../out/tube-light-start-2.m4a';
import atube_light_start_3 from '../out/tube-light-start-3.m4a';
import awindow_on_1 from '../out/window-on-1.m4a';
import awindow_on_2 from '../out/window-on-2.m4a';
import awindow_on_3 from '../out/window-on-3.m4a';
import awindow_on_4 from '../out/window-on-4.m4a';
import awindow_on_5 from '../out/window-on-5.m4a';
import awire_wind from '../out/wire-wind.m4a';
export const files = {
  'app-message': { url: aapp_message, gain: -8.5 },
  'app-moment': { url: aapp_moment, gain: -9.1 },
  'app-ring': { url: aapp_ring, gain: -1.9 },
  'ballpoint-tick-1': { url: aballpoint_tick_1, gain: -10.7 },
  'ballpoint-tick-2': { url: aballpoint_tick_2, gain: -10.7 },
  'ballpoint-tick-3': { url: aballpoint_tick_3, gain: -10.8 },
  'bird-wings-1': { url: abird_wings_1, gain: -13 },
  'bird-wings-2': { url: abird_wings_2, gain: -12.6 },
  'call-end': { url: acall_end, gain: -11 },
  'call-on': { url: acall_on, gain: -9.1 },
  'cloth-bag-1': { url: acloth_bag_1, gain: -8.1 },
  'cloth-flap-1': { url: acloth_flap_1, gain: -8.9 },
  'cloth-flap-2': { url: acloth_flap_2, gain: -8.6 },
  'cloth-move-1': { url: acloth_move_1, gain: -11.1 },
  'cloth-move-2': { url: acloth_move_2, gain: -11.2 },
  'creak-cane-1': { url: acreak_cane_1, gain: -11.2 },
  'creak-cane-2': { url: acreak_cane_2, gain: -11.1 },
  'creak-cane-3': { url: acreak_cane_3, gain: -12.1 },
  'creak-cot-1': { url: acreak_cot_1, gain: -9.2 },
  'creak-cot-2': { url: acreak_cot_2, gain: -9 },
  'day-air': { url: aday_air, gain: -0.7, kind: 'loop', L: 31 },
  'flame-gas-1': { url: aflame_gas_1, gain: -8.8 },
  'floor-room': { url: afloor_room, gain: -6.8, kind: 'loop', L: 27.5 },
  'guitar-body-1': { url: aguitar_body_1, gain: -12.2 },
  'guitar-try-1': { url: aguitar_try_1, gain: -6.1 },
  'guitar-try-2': { url: aguitar_try_2, gain: -6.1 },
  'house-dish-1': { url: ahouse_dish_1, gain: -8.6 },
  'house-dish-2': { url: ahouse_dish_2, gain: -7.7 },
  'house-dish-3': { url: ahouse_dish_3, gain: -7.9 },
  'house-door-1': { url: ahouse_door_1, gain: -10.4 },
  'house-door-2': { url: ahouse_door_2, gain: -9.9 },
  'house-steps-1': { url: ahouse_steps_1, gain: -10 },
  'house-steps-2': { url: ahouse_steps_2, gain: -9.8 },
  'house-tap-1': { url: ahouse_tap_1, gain: -9.8 },
  'house-tap-2': { url: ahouse_tap_2, gain: -9.8 },
  'house-window-1': { url: ahouse_window_1, gain: -10.7 },
  'house-window-2': { url: ahouse_window_2, gain: -10.8 },
  'kettle-boil': { url: akettle_boil, gain: -3.5 },
  'lane-bell-1': { url: alane_bell_1, gain: -13.5 },
  'lane-bell-2': { url: alane_bell_2, gain: -14.1 },
  'lane-bell-3': { url: alane_bell_3, gain: -14.5 },
  'lane-stick-1': { url: alane_stick_1, gain: -9.8 },
  'lane-stick-2': { url: alane_stick_2, gain: -9.4 },
  'leaves': { url: aleaves, gain: -6.7, kind: 'loop', L: 26 },
  'line-air': { url: aline_air, gain: -4.8, kind: 'loop', L: 11 },
  'msg-tick-in-1': { url: amsg_tick_in_1, gain: -12.3 },
  'msg-tick-in-2': { url: amsg_tick_in_2, gain: -11 },
  'msg-tick-in-3': { url: amsg_tick_in_3, gain: -10.9 },
  'msg-tick-in-4': { url: amsg_tick_in_4, gain: -10.7 },
  'msg-tick-in-5': { url: amsg_tick_in_5, gain: -11.8 },
  'msg-tick-out-1': { url: amsg_tick_out_1, gain: -14 },
  'msg-tick-out-2': { url: amsg_tick_out_2, gain: -14.1 },
  'msg-tick-out-3': { url: amsg_tick_out_3, gain: -14 },
  'night-air': { url: anight_air, gain: -1.8, kind: 'loop', L: 29 },
  'night-room': { url: anight_room, gain: -2.8, kind: 'loop', L: 23 },
  'paper-finger': { url: apaper_finger, gain: -3.3, kind: 'loop', L: 5.6 },
  'paper-land-1': { url: apaper_land_1, gain: -8.1 },
  'paper-land-2': { url: apaper_land_2, gain: -8.2 },
  'paper-mark-1': { url: apaper_mark_1, gain: -11.6 },
  'paper-mark-2': { url: apaper_mark_2, gain: -11.4 },
  'paper-slide-1': { url: apaper_slide_1, gain: -11.4 },
  'paper-slide-2': { url: apaper_slide_2, gain: -10.4 },
  'paper-turn-1': { url: apaper_turn_1, gain: -10.7 },
  'paper-turn-2': { url: apaper_turn_2, gain: -9.9 },
  'pateela-cloth': { url: apateela_cloth, gain: 1.4, kind: 'loop', L: 9.5 },
  'phone-buzz-call-1': { url: aphone_buzz_call_1, gain: -8.1 },
  'phone-buzz-wood-1': { url: aphone_buzz_wood_1, gain: -8 },
  'phone-buzz-wood-2': { url: aphone_buzz_wood_2, gain: -8.4 },
  'phone-buzz-wood-3': { url: aphone_buzz_wood_3, gain: -8.2 },
  'rain-tin': { url: arain_tin, gain: 0.6, kind: 'loop', L: 19 },
  'scooter-1': { url: ascooter_1, gain: -5.1 },
  'scooter-2': { url: ascooter_2, gain: -5.2 },
  'set-mug-1': { url: aset_mug_1, gain: -8.2 },
  'set-phone-1': { url: aset_phone_1, gain: -9.3 },
  'set-phone-2': { url: aset_phone_2, gain: -9.4 },
  'shutter-1': { url: ashutter_1, gain: -3 },
  'shutter-2': { url: ashutter_2, gain: -3 },
  'spoon-glass-1': { url: aspoon_glass_1, gain: -11.4 },
  'spoon-glass-2': { url: aspoon_glass_2, gain: -11.1 },
  'spoon-ladle-1': { url: aspoon_ladle_1, gain: -8.9 },
  'spoon-ladle-2': { url: aspoon_ladle_2, gain: -9 },
  'steel-heavy-1': { url: asteel_heavy_1, gain: -5.9 },
  'steel-heavy-2': { url: asteel_heavy_2, gain: -6.2 },
  'steel-lid-1': { url: asteel_lid_1, gain: -8.4 },
  'steel-lid-2': { url: asteel_lid_2, gain: -8.2 },
  'steel-lid-3': { url: asteel_lid_3, gain: -8 },
  'steel-set-1': { url: asteel_set_1, gain: -6.3 },
  'steel-set-2': { url: asteel_set_2, gain: -6.3 },
  'steel-set-3': { url: asteel_set_3, gain: -6 },
  'steel-set-4': { url: asteel_set_4, gain: -6.7 },
  'stove': { url: astove, gain: -0.7, kind: 'loop', L: 17 },
  'switch-off-1': { url: aswitch_off_1, gain: -4 },
  'switch-off-2': { url: aswitch_off_2, gain: -4.1 },
  'switch-on-1': { url: aswitch_on_1, gain: -4 },
  'switch-on-2': { url: aswitch_on_2, gain: -4.2 },
  'switch-on-3': { url: aswitch_on_3, gain: -3.9 },
  'tank-fill': { url: atank_fill, gain: -7.8, kind: 'loop', L: 21 },
  'thread-a': { url: athread_a, gain: -15 },
  'thread-b': { url: athread_b, gain: -13 },
  'thread-c': { url: athread_c, gain: -13.6 },
  'thread-d': { url: athread_d, gain: -16.7 },
  'thread-e': { url: athread_e, gain: -16.8 },
  'thread-f': { url: athread_f, gain: -14 },
  'thread-rest': { url: athread_rest, gain: -12.7 },
  'touch-press-1': { url: atouch_press_1, gain: -11.9 },
  'touch-thumb-1': { url: atouch_thumb_1, gain: -14.9 },
  'touch-thumb-2': { url: atouch_thumb_2, gain: -15.3 },
  'touch-thumb-3': { url: atouch_thumb_3, gain: -15.2 },
  'touch-type-1': { url: atouch_type_1, gain: -12.2 },
  'touch-type-2': { url: atouch_type_2, gain: -12.2 },
  'touch-type-3': { url: atouch_type_3, gain: -12.1 },
  'train-far': { url: atrain_far, gain: 2.2, kind: 'loop', L: 16.01 },
  'tube-light-hum': { url: atube_light_hum, gain: -6.8, kind: 'loop', L: 6 },
  'tube-light-start-1': { url: atube_light_start_1, gain: -8.1 },
  'tube-light-start-2': { url: atube_light_start_2, gain: -7.7 },
  'tube-light-start-3': { url: atube_light_start_3, gain: -8.4 },
  'window-on-1': { url: awindow_on_1, gain: -8.8 },
  'window-on-2': { url: awindow_on_2, gain: -8.6 },
  'window-on-3': { url: awindow_on_3, gain: -8.5 },
  'window-on-4': { url: awindow_on_4, gain: -8.1 },
  'window-on-5': { url: awindow_on_5, gain: -9.3 },
  'wire-wind': { url: awire_wind, gain: -5.9, kind: 'loop', L: 24 },
};
export const page = () => mount({ map, files, stops });
export { map };
