import { mount } from '../mount.js';
import map, { stops } from '../map-day-things.js';
import aapp_message from '../app/app-message.m4a';
import aapp_moment from '../app/app-moment.m4a';
import aapp_ringback from '../app/app-ringback.m4a';
import aballpoint_line from '../out/ballpoint-line.m4a';
import aballpoint_tick_1 from '../out/ballpoint-tick-1.m4a';
import aballpoint_tick_2 from '../out/ballpoint-tick-2.m4a';
import aballpoint_tick_3 from '../out/ballpoint-tick-3.m4a';
import abird_dove_1 from '../out/bird-dove-1.m4a';
import abird_sparrow_1 from '../out/bird-sparrow-1.m4a';
import abird_sparrow_2 from '../out/bird-sparrow-2.m4a';
import abird_sparrow_3 from '../out/bird-sparrow-3.m4a';
import abird_wings_1 from '../out/bird-wings-1.m4a';
import abird_wings_2 from '../out/bird-wings-2.m4a';
import acall_end from '../out/call-end.m4a';
import acall_on from '../out/call-on.m4a';
import acloth_bag_1 from '../out/cloth-bag-1.m4a';
import acloth_flap_1 from '../out/cloth-flap-1.m4a';
import acloth_flap_2 from '../out/cloth-flap-2.m4a';
import acloth_move_1 from '../out/cloth-move-1.m4a';
import acloth_move_2 from '../out/cloth-move-2.m4a';
import acreak_arm_1 from '../out/creak-arm-1.m4a';
import acreak_cane_1 from '../out/creak-cane-1.m4a';
import acreak_cane_2 from '../out/creak-cane-2.m4a';
import acreak_cane_3 from '../out/creak-cane-3.m4a';
import acreak_cot_1 from '../out/creak-cot-1.m4a';
import acreak_cot_2 from '../out/creak-cot-2.m4a';
import acups from '../out/cups.m4a';
import aday_air from '../out/day-air.m4a';
import afan_sock from '../out/fan-sock.m4a';
import aflame_match_1 from '../out/flame-match-1.m4a';
import aflame_match_2 from '../out/flame-match-2.m4a';
import aflame_torch_1 from '../out/flame-torch-1.m4a';
import aflame_torch_2 from '../out/flame-torch-2.m4a';
import afloor_room from '../out/floor-room.m4a';
import ahall from '../out/hall.m4a';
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
import akettle_click from '../out/kettle-click.m4a';
import akettle_pour from '../out/kettle-pour.m4a';
import alane_bell_1 from '../out/lane-bell-1.m4a';
import alane_bell_2 from '../out/lane-bell-2.m4a';
import alane_bell_3 from '../out/lane-bell-3.m4a';
import alane_roll_1 from '../out/lane-roll-1.m4a';
import alane_roll_2 from '../out/lane-roll-2.m4a';
import alane_stick_1 from '../out/lane-stick-1.m4a';
import alane_stick_2 from '../out/lane-stick-2.m4a';
import aleaves from '../out/leaves.m4a';
import aline_air from '../out/line-air.m4a';
import ametro from '../out/metro.m4a';
import ametro_doors_1 from '../out/metro-doors-1.m4a';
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
import apaper_land_1 from '../out/paper-land-1.m4a';
import apaper_land_2 from '../out/paper-land-2.m4a';
import apaper_slide_1 from '../out/paper-slide-1.m4a';
import apaper_slide_2 from '../out/paper-slide-2.m4a';
import apaper_turn_1 from '../out/paper-turn-1.m4a';
import apaper_turn_2 from '../out/paper-turn-2.m4a';
import aphone_buzz_steel_1 from '../out/phone-buzz-steel-1.m4a';
import aphone_buzz_wood_1 from '../out/phone-buzz-wood-1.m4a';
import aphone_buzz_wood_2 from '../out/phone-buzz-wood-2.m4a';
import aphone_buzz_wood_3 from '../out/phone-buzz-wood-3.m4a';
import apower_cut from '../out/power-cut.m4a';
import aradio_tune_band from '../out/radio-tune-band.m4a';
import aradio_tune_station from '../out/radio-tune-station.m4a';
import aradio_warm from '../out/radio-warm.m4a';
import arain_tin from '../out/rain-tin.m4a';
import ascooter_1 from '../out/scooter-1.m4a';
import ascooter_2 from '../out/scooter-2.m4a';
import ascrew from '../out/screw.m4a';
import aset_book_1 from '../out/set-book-1.m4a';
import aset_book_2 from '../out/set-book-2.m4a';
import aset_glass_1 from '../out/set-glass-1.m4a';
import aset_glass_2 from '../out/set-glass-2.m4a';
import aset_mug_1 from '../out/set-mug-1.m4a';
import aset_phone_1 from '../out/set-phone-1.m4a';
import aset_phone_2 from '../out/set-phone-2.m4a';
import ashutter_1 from '../out/shutter-1.m4a';
import ashutter_2 from '../out/shutter-2.m4a';
import aspoon_glass_1 from '../out/spoon-glass-1.m4a';
import aspoon_glass_2 from '../out/spoon-glass-2.m4a';
import aspoon_ladle_1 from '../out/spoon-ladle-1.m4a';
import aspoon_ladle_2 from '../out/spoon-ladle-2.m4a';
import aspoon_plate_1 from '../out/spoon-plate-1.m4a';
import aspoon_plate_2 from '../out/spoon-plate-2.m4a';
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
import astreet_dawn from '../out/street-dawn.m4a';
import aswitch_off_1 from '../out/switch-off-1.m4a';
import aswitch_off_2 from '../out/switch-off-2.m4a';
import aswitch_on_1 from '../out/switch-on-1.m4a';
import aswitch_on_2 from '../out/switch-on-2.m4a';
import aswitch_on_3 from '../out/switch-on-3.m4a';
import athread_note_a from '../out/thread-note-a.m4a';
import athread_note_b from '../out/thread-note-b.m4a';
import athread_note_c from '../out/thread-note-c.m4a';
import atouch_press_1 from '../out/touch-press-1.m4a';
import atouch_thumb_1 from '../out/touch-thumb-1.m4a';
import atouch_thumb_2 from '../out/touch-thumb-2.m4a';
import atouch_thumb_3 from '../out/touch-thumb-3.m4a';
import atouch_type_1 from '../out/touch-type-1.m4a';
import atouch_type_2 from '../out/touch-type-2.m4a';
import atouch_type_3 from '../out/touch-type-3.m4a';
import atube_light_hum from '../out/tube-light-hum.m4a';
import atube_light_start_1 from '../out/tube-light-start-1.m4a';
import atube_light_start_2 from '../out/tube-light-start-2.m4a';
import atube_light_start_3 from '../out/tube-light-start-3.m4a';
import awood_turn from '../out/wood-turn.m4a';
import aworks_knob_1 from '../out/works-knob-1.m4a';
import aworks_knob_2 from '../out/works-knob-2.m4a';
import aworks_screw_1 from '../out/works-screw-1.m4a';
import aworks_screw_2 from '../out/works-screw-2.m4a';
import aworks_screw_3 from '../out/works-screw-3.m4a';
import aworks_tool_1 from '../out/works-tool-1.m4a';
import aworks_tool_2 from '../out/works-tool-2.m4a';
import aworks_vanes_1 from '../out/works-vanes-1.m4a';
export const files = {
  'app-message': { url: aapp_message, gain: -8.5 },
  'app-moment': { url: aapp_moment, gain: -9.1 },
  'app-ringback': { url: aapp_ringback, gain: -7 },
  'ballpoint-line': { url: aballpoint_line, gain: -1, kind: 'loop', L: 9 },
  'ballpoint-tick-1': { url: aballpoint_tick_1, gain: -10.7 },
  'ballpoint-tick-2': { url: aballpoint_tick_2, gain: -10.7 },
  'ballpoint-tick-3': { url: aballpoint_tick_3, gain: -10.8 },
  'bird-dove-1': { url: abird_dove_1, gain: -12.1 },
  'bird-sparrow-1': { url: abird_sparrow_1, gain: -13.4 },
  'bird-sparrow-2': { url: abird_sparrow_2, gain: -14.5 },
  'bird-sparrow-3': { url: abird_sparrow_3, gain: -14.3 },
  'bird-wings-1': { url: abird_wings_1, gain: -13 },
  'bird-wings-2': { url: abird_wings_2, gain: -12.6 },
  'call-end': { url: acall_end, gain: -11 },
  'call-on': { url: acall_on, gain: -9.1 },
  'cloth-bag-1': { url: acloth_bag_1, gain: -8.1 },
  'cloth-flap-1': { url: acloth_flap_1, gain: -8.9 },
  'cloth-flap-2': { url: acloth_flap_2, gain: -8.6 },
  'cloth-move-1': { url: acloth_move_1, gain: -11.1 },
  'cloth-move-2': { url: acloth_move_2, gain: -11.2 },
  'creak-arm-1': { url: acreak_arm_1, gain: -10 },
  'creak-cane-1': { url: acreak_cane_1, gain: -11.2 },
  'creak-cane-2': { url: acreak_cane_2, gain: -11.1 },
  'creak-cane-3': { url: acreak_cane_3, gain: -12.1 },
  'creak-cot-1': { url: acreak_cot_1, gain: -9.2 },
  'creak-cot-2': { url: acreak_cot_2, gain: -9 },
  'cups': { url: acups, gain: -3.7, kind: 'loop', L: 19.5 },
  'day-air': { url: aday_air, gain: -0.7, kind: 'loop', L: 31 },
  'fan-sock': { url: afan_sock, gain: 0.2, kind: 'loop', L: 8 },
  'flame-match-1': { url: aflame_match_1, gain: -9.9 },
  'flame-match-2': { url: aflame_match_2, gain: -10.2 },
  'flame-torch-1': { url: aflame_torch_1, gain: -11 },
  'flame-torch-2': { url: aflame_torch_2, gain: -11.2 },
  'floor-room': { url: afloor_room, gain: -6.8, kind: 'loop', L: 27.5 },
  'hall': { url: ahall, gain: -5.8, kind: 'loop', L: 25 },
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
  'kettle-click': { url: akettle_click, gain: -6.1 },
  'kettle-pour': { url: akettle_pour, gain: -8.3 },
  'lane-bell-1': { url: alane_bell_1, gain: -13.5 },
  'lane-bell-2': { url: alane_bell_2, gain: -14.1 },
  'lane-bell-3': { url: alane_bell_3, gain: -14.5 },
  'lane-roll-1': { url: alane_roll_1, gain: -12 },
  'lane-roll-2': { url: alane_roll_2, gain: -11.9 },
  'lane-stick-1': { url: alane_stick_1, gain: -9.8 },
  'lane-stick-2': { url: alane_stick_2, gain: -9.4 },
  'leaves': { url: aleaves, gain: -6.7, kind: 'loop', L: 26 },
  'line-air': { url: aline_air, gain: -4.8, kind: 'loop', L: 11 },
  'metro': { url: ametro, gain: 4.4, kind: 'loop', L: 12 },
  'metro-doors-1': { url: ametro_doors_1, gain: -5.8 },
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
  'paper-land-1': { url: apaper_land_1, gain: -8.1 },
  'paper-land-2': { url: apaper_land_2, gain: -8.2 },
  'paper-slide-1': { url: apaper_slide_1, gain: -11.4 },
  'paper-slide-2': { url: apaper_slide_2, gain: -10.4 },
  'paper-turn-1': { url: apaper_turn_1, gain: -10.7 },
  'paper-turn-2': { url: apaper_turn_2, gain: -9.9 },
  'phone-buzz-steel-1': { url: aphone_buzz_steel_1, gain: -7.9 },
  'phone-buzz-wood-1': { url: aphone_buzz_wood_1, gain: -8 },
  'phone-buzz-wood-2': { url: aphone_buzz_wood_2, gain: -8.4 },
  'phone-buzz-wood-3': { url: aphone_buzz_wood_3, gain: -8.2 },
  'power-cut': { url: apower_cut, gain: -1.2 },
  'radio-tune-band': { url: aradio_tune_band, gain: 0.3, kind: 'loop', L: 23.5 },
  'radio-tune-station': { url: aradio_tune_station, gain: 4, kind: 'loop', L: 46.08 },
  'radio-warm': { url: aradio_warm, gain: -2.2 },
  'rain-tin': { url: arain_tin, gain: 0.6, kind: 'loop', L: 19 },
  'scooter-1': { url: ascooter_1, gain: -5.1 },
  'scooter-2': { url: ascooter_2, gain: -5.2 },
  'screw': { url: ascrew, gain: 1.4, kind: 'loop', L: 5 },
  'set-book-1': { url: aset_book_1, gain: -7 },
  'set-book-2': { url: aset_book_2, gain: -7.2 },
  'set-glass-1': { url: aset_glass_1, gain: -6.9 },
  'set-glass-2': { url: aset_glass_2, gain: -7.3 },
  'set-mug-1': { url: aset_mug_1, gain: -8.2 },
  'set-phone-1': { url: aset_phone_1, gain: -9.3 },
  'set-phone-2': { url: aset_phone_2, gain: -9.4 },
  'shutter-1': { url: ashutter_1, gain: -3 },
  'shutter-2': { url: ashutter_2, gain: -3 },
  'spoon-glass-1': { url: aspoon_glass_1, gain: -11.4 },
  'spoon-glass-2': { url: aspoon_glass_2, gain: -11.1 },
  'spoon-ladle-1': { url: aspoon_ladle_1, gain: -8.9 },
  'spoon-ladle-2': { url: aspoon_ladle_2, gain: -9 },
  'spoon-plate-1': { url: aspoon_plate_1, gain: -10.3 },
  'spoon-plate-2': { url: aspoon_plate_2, gain: -10.2 },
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
  'street-dawn': { url: astreet_dawn, gain: -0.8, kind: 'loop', L: 27 },
  'switch-off-1': { url: aswitch_off_1, gain: -4 },
  'switch-off-2': { url: aswitch_off_2, gain: -4.1 },
  'switch-on-1': { url: aswitch_on_1, gain: -4 },
  'switch-on-2': { url: aswitch_on_2, gain: -4.2 },
  'switch-on-3': { url: aswitch_on_3, gain: -3.9 },
  'thread-note-a': { url: athread_note_a, gain: -9.6 },
  'thread-note-b': { url: athread_note_b, gain: -9 },
  'thread-note-c': { url: athread_note_c, gain: -8.6 },
  'touch-press-1': { url: atouch_press_1, gain: -11.9 },
  'touch-thumb-1': { url: atouch_thumb_1, gain: -14.9 },
  'touch-thumb-2': { url: atouch_thumb_2, gain: -15.3 },
  'touch-thumb-3': { url: atouch_thumb_3, gain: -15.2 },
  'touch-type-1': { url: atouch_type_1, gain: -12.2 },
  'touch-type-2': { url: atouch_type_2, gain: -12.2 },
  'touch-type-3': { url: atouch_type_3, gain: -12.1 },
  'tube-light-hum': { url: atube_light_hum, gain: -6.8, kind: 'loop', L: 6 },
  'tube-light-start-1': { url: atube_light_start_1, gain: -8.1 },
  'tube-light-start-2': { url: atube_light_start_2, gain: -7.7 },
  'tube-light-start-3': { url: atube_light_start_3, gain: -8.4 },
  'wood-turn': { url: awood_turn, gain: -1.7, kind: 'loop', L: 7.3 },
  'works-knob-1': { url: aworks_knob_1, gain: -11.3 },
  'works-knob-2': { url: aworks_knob_2, gain: -11.3 },
  'works-screw-1': { url: aworks_screw_1, gain: -11 },
  'works-screw-2': { url: aworks_screw_2, gain: -11.4 },
  'works-screw-3': { url: aworks_screw_3, gain: -11 },
  'works-tool-1': { url: aworks_tool_1, gain: -10 },
  'works-tool-2': { url: aworks_tool_2, gain: -10 },
  'works-vanes-1': { url: aworks_vanes_1, gain: -12.8 },
};
export const page = () => mount({ map, files, stops });
export { map };
