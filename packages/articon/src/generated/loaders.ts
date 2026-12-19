// Generated. Name → lazy loader (one chunk per icon) + alias resolution.
import type { IconDef } from '../core/types';
export type IconName =
  | 'activity'
  | 'alarm-clock'
  | 'ambulance'
  | 'aperture'
  | 'api'
  | 'app-window'
  | 'app-window-mac'
  | 'apple'
  | 'armchair'
  | 'arrow-down'
  | 'arrow-down-left'
  | 'arrow-left'
  | 'arrow-left-right'
  | 'arrow-right'
  | 'arrow-up'
  | 'arrow-up-right'
  | 'at-sign'
  | 'atom'
  | 'audio-lines'
  | 'award'
  | 'backpack'
  | 'badge'
  | 'badge-check'
  | 'badge-dollar-sign'
  | 'badge-exclamation-point'
  | 'badge-info'
  | 'badge-percent'
  | 'badge-question-mark'
  | 'ban'
  | 'bandage'
  | 'banknote'
  | 'barcode'
  | 'bath'
  | 'battery'
  | 'battery-charging'
  | 'bed'
  | 'bed-double'
  | 'beef'
  | 'beer'
  | 'bell'
  | 'bell-check'
  | 'bell-dot'
  | 'bell-minus'
  | 'bell-off'
  | 'bell-plus'
  | 'bell-ring'
  | 'binary'
  | 'binoculars'
  | 'blocks'
  | 'bluetooth'
  | 'bone'
  | 'book'
  | 'book-bookmark'
  | 'book-open'
  | 'book-open-check'
  | 'book-plus'
  | 'book-search'
  | 'book-text'
  | 'bookmark'
  | 'bookmark-check'
  | 'bookmark-plus'
  | 'bot'
  | 'box'
  | 'boxes'
  | 'braces'
  | 'brackets'
  | 'brain'
  | 'brain-circuit'
  | 'briefcase'
  | 'briefcase-business'
  | 'briefcase-medical'
  | 'brush'
  | 'bug'
  | 'bug-off'
  | 'building'
  | 'building-complex'
  | 'bus'
  | 'cake'
  | 'calculator'
  | 'calendar'
  | 'calendar-check'
  | 'calendar-clock'
  | 'calendar-days'
  | 'calendar-plus'
  | 'calendar-x'
  | 'camera'
  | 'camera-off'
  | 'car'
  | 'car-front'
  | 'carrot'
  | 'certificate'
  | 'chart-area'
  | 'chart-bar'
  | 'chart-line'
  | 'chart-network'
  | 'chart-no-axes-column'
  | 'chart-no-axes-combined'
  | 'chart-no-axes-gantt'
  | 'chart-pie'
  | 'chart-scatter'
  | 'chart-spline'
  | 'check'
  | 'check-check'
  | 'chef-hat'
  | 'chess-bishop'
  | 'chess-king'
  | 'chess-knight'
  | 'chess-pawn'
  | 'chess-queen'
  | 'chess-rook'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-up'
  | 'chevrons-down'
  | 'chevrons-left'
  | 'chevrons-right'
  | 'chevrons-up'
  | 'circle-check'
  | 'circle-check-big'
  | 'circle-dollar-sign'
  | 'circle-exclamation-point'
  | 'circle-gauge'
  | 'circle-pause'
  | 'circle-play'
  | 'circle-question-mark'
  | 'circle-user'
  | 'circle-x'
  | 'clapperboard'
  | 'clipboard'
  | 'clipboard-check'
  | 'clipboard-copy'
  | 'clipboard-list'
  | 'clipboard-pen'
  | 'clipboard-plus'
  | 'clipboard-pulse'
  | 'clock'
  | 'clock-3'
  | 'cloud'
  | 'cloud-check'
  | 'cloud-cog'
  | 'cloud-download'
  | 'cloud-off'
  | 'cloud-sun'
  | 'cloud-upload'
  | 'code'
  | 'code-xml'
  | 'coffee'
  | 'coins'
  | 'columns-2'
  | 'command'
  | 'compass'
  | 'computer'
  | 'contact'
  | 'contact-round'
  | 'container'
  | 'contrast'
  | 'cookie'
  | 'cooking-pot'
  | 'copy'
  | 'cpu'
  | 'credit-card'
  | 'credit-card-check'
  | 'credit-card-minus'
  | 'credit-card-plus'
  | 'credit-card-x'
  | 'crop'
  | 'cross'
  | 'crosshair'
  | 'crown'
  | 'cup-soda'
  | 'database'
  | 'database-backup'
  | 'database-zap'
  | 'dice-1'
  | 'dice-2'
  | 'dice-3'
  | 'dice-4'
  | 'dice-5'
  | 'dice-6'
  | 'dices'
  | 'dna'
  | 'door-closed'
  | 'door-open'
  | 'download'
  | 'droplet'
  | 'droplets'
  | 'earth'
  | 'earth-lock'
  | 'eighth-note'
  | 'eighth-notes'
  | 'ellipsis'
  | 'ellipsis-vertical'
  | 'eraser'
  | 'expand'
  | 'external-link'
  | 'eye'
  | 'eye-closed'
  | 'eye-off'
  | 'fence'
  | 'file'
  | 'file-chart-column'
  | 'file-chart-line'
  | 'file-check'
  | 'file-code'
  | 'file-headphone'
  | 'file-image'
  | 'file-lock'
  | 'file-minus'
  | 'file-pen'
  | 'file-play'
  | 'file-plus'
  | 'file-search'
  | 'file-spreadsheet'
  | 'file-text'
  | 'file-user'
  | 'film'
  | 'fingerprint-pattern'
  | 'fish'
  | 'flag'
  | 'flag-triangle-right'
  | 'flame'
  | 'flask-conical'
  | 'focus'
  | 'folder'
  | 'folder-check'
  | 'folder-git'
  | 'folder-lock'
  | 'folder-open'
  | 'folder-plus'
  | 'folder-search'
  | 'footprints'
  | 'fuel'
  | 'funnel'
  | 'gallery-horizontal'
  | 'gallery-vertical'
  | 'gamepad'
  | 'gamepad-2'
  | 'gamepad-directional'
  | 'gauge'
  | 'gem'
  | 'germ'
  | 'ghost'
  | 'gift'
  | 'git-branch'
  | 'git-commit-horizontal'
  | 'git-merge'
  | 'git-pull-request'
  | 'glass-water'
  | 'globe'
  | 'globe-lock'
  | 'gpu'
  | 'graduation-cap'
  | 'grid-2x2'
  | 'grid-3x3'
  | 'hammer'
  | 'hand'
  | 'hand-coins'
  | 'hand-heart'
  | 'hand-helping'
  | 'handshake'
  | 'hard-drive'
  | 'hash'
  | 'headphones'
  | 'headset'
  | 'heart'
  | 'heart-crack'
  | 'heart-handshake'
  | 'heart-pulse'
  | 'highlighter'
  | 'hospital'
  | 'hotel'
  | 'hourglass'
  | 'house'
  | 'houses'
  | 'ice-cream-cone'
  | 'id-card'
  | 'image'
  | 'image-down'
  | 'image-minus'
  | 'image-play'
  | 'image-plus'
  | 'image-sparkles'
  | 'image-up'
  | 'images'
  | 'inbox'
  | 'info'
  | 'joystick'
  | 'kanban'
  | 'key'
  | 'key-round'
  | 'key-square'
  | 'keyboard'
  | 'lamp'
  | 'landmark'
  | 'laptop'
  | 'layout-dashboard'
  | 'layout-grid'
  | 'layout-list'
  | 'layout-template'
  | 'leaf'
  | 'lectern'
  | 'letter-h'
  | 'library'
  | 'library-big'
  | 'lightbulb'
  | 'lightbulb-off'
  | 'link'
  | 'link-horizontal'
  | 'list'
  | 'list-check'
  | 'list-filter'
  | 'list-ordered'
  | 'list-plus'
  | 'list-todo'
  | 'loader'
  | 'loader-circle'
  | 'loader-pinwheel'
  | 'locate'
  | 'locate-fixed'
  | 'locate-off'
  | 'lock'
  | 'lock-keyhole'
  | 'lock-keyhole-open'
  | 'lock-open'
  | 'log-in'
  | 'log-out'
  | 'luggage'
  | 'mail'
  | 'mail-check'
  | 'mail-exclamation-point'
  | 'mail-open'
  | 'mail-plus'
  | 'mail-question-mark'
  | 'mail-x'
  | 'map'
  | 'map-minus'
  | 'map-pin'
  | 'map-pin-check'
  | 'map-pin-house'
  | 'map-pin-off'
  | 'map-pin-plus'
  | 'map-pin-search'
  | 'map-pinned'
  | 'map-pins'
  | 'map-plus'
  | 'maximize'
  | 'medal'
  | 'megaphone'
  | 'memory-stick'
  | 'menu'
  | 'message-circle'
  | 'message-circle-heart'
  | 'message-square'
  | 'message-square-exclamation-point'
  | 'message-square-plus'
  | 'message-square-reply'
  | 'message-square-share'
  | 'message-square-text'
  | 'messages-circle'
  | 'messages-square'
  | 'mic'
  | 'mic-off'
  | 'mic-vocal'
  | 'microscope'
  | 'milk'
  | 'minimize'
  | 'minus'
  | 'monitor'
  | 'monitor-cog'
  | 'monitor-dot'
  | 'monitor-sun'
  | 'moon'
  | 'moon-star'
  | 'mountain'
  | 'mountain-snow'
  | 'mouse'
  | 'move-up-right'
  | 'navigation'
  | 'navigation-vertical'
  | 'network'
  | 'network-off'
  | 'newspaper'
  | 'notebook'
  | 'notebook-pen'
  | 'notebook-tabs'
  | 'octagon-exclamation-point'
  | 'orbit'
  | 'package'
  | 'package-check'
  | 'package-minus'
  | 'package-open'
  | 'package-plus'
  | 'package-search'
  | 'package-x'
  | 'paintbrush'
  | 'palette'
  | 'panel-bottom'
  | 'panel-left'
  | 'panel-left-close'
  | 'panel-left-open'
  | 'panel-right'
  | 'panel-top'
  | 'panels-top-left'
  | 'parentheses'
  | 'party-popper'
  | 'passport'
  | 'pause'
  | 'pen'
  | 'pen-line'
  | 'pencil'
  | 'pencil-line'
  | 'pencil-ruler'
  | 'percent'
  | 'person-cycling'
  | 'person-wheelchair-mobility'
  | 'phone'
  | 'phone-call'
  | 'phone-incoming'
  | 'phone-missed'
  | 'phone-off'
  | 'phone-outgoing'
  | 'pill'
  | 'pill-bottle'
  | 'pizza'
  | 'plane'
  | 'plane-landing'
  | 'plane-takeoff'
  | 'play'
  | 'plus'
  | 'podium'
  | 'presentation'
  | 'printer'
  | 'projector'
  | 'qr-code'
  | 'quote'
  | 'radio'
  | 'receipt'
  | 'receipt-indian-rupee'
  | 'receipt-text'
  | 'redo-2'
  | 'refresh-cw'
  | 'rocket'
  | 'rotate-ccw'
  | 'rotate-cw'
  | 'route'
  | 'route-off'
  | 'rows-2'
  | 'rss'
  | 'ruler'
  | 'salad'
  | 'sandwich'
  | 'save'
  | 'scale'
  | 'scan'
  | 'scan-barcode'
  | 'scan-eye'
  | 'scan-face'
  | 'scan-heart'
  | 'scan-qr-code'
  | 'scan-search'
  | 'school'
  | 'search'
  | 'search-check'
  | 'search-x'
  | 'send'
  | 'send-horizontal'
  | 'server'
  | 'server-cog'
  | 'server-crash'
  | 'server-off'
  | 'settings'
  | 'settings-2'
  | 'share'
  | 'share-2'
  | 'shield'
  | 'shield-ban'
  | 'shield-check'
  | 'shield-exclamation-point'
  | 'shield-off'
  | 'shield-plus'
  | 'shield-user'
  | 'shield-x'
  | 'ship'
  | 'ship-wheel'
  | 'shirt'
  | 'shopping-bag'
  | 'shopping-basket'
  | 'shopping-cart'
  | 'shopping-cart-minus'
  | 'shopping-cart-plus'
  | 'shower-head'
  | 'shrink'
  | 'sigma'
  | 'signpost'
  | 'signpost-big'
  | 'skull'
  | 'sliders-horizontal'
  | 'smartphone'
  | 'sofa'
  | 'soup'
  | 'sparkles'
  | 'sprout'
  | 'square-letter-p'
  | 'square-menu'
  | 'square-pen'
  | 'square-terminal'
  | 'star'
  | 'star-half'
  | 'stethoscope'
  | 'store'
  | 'sun'
  | 'sun-medium'
  | 'sun-moon'
  | 'swords'
  | 'syringe'
  | 'table'
  | 'table-properties'
  | 'tablet'
  | 'tablets'
  | 'tag'
  | 'tags'
  | 'target'
  | 'tent'
  | 'tent-tree'
  | 'terminal'
  | 'test-tube'
  | 'text-align-start'
  | 'text-cursor'
  | 'text-quote'
  | 'thermometer'
  | 'thermometer-snowflake'
  | 'thermometer-sun'
  | 'thumbs-down'
  | 'thumbs-up'
  | 'ticket'
  | 'ticket-check'
  | 'ticket-percent'
  | 'timer'
  | 'train-front'
  | 'tram-front'
  | 'trash'
  | 'tree-deciduous'
  | 'tree-palm'
  | 'trees'
  | 'trending-down'
  | 'trending-up'
  | 'triangle-exclamation-point'
  | 'trophy'
  | 'truck'
  | 'truck-electric'
  | 'undo-2'
  | 'university'
  | 'upload'
  | 'user'
  | 'user-check'
  | 'user-cog'
  | 'user-minus'
  | 'user-pen'
  | 'user-plus'
  | 'user-round'
  | 'user-round-check'
  | 'user-round-cog'
  | 'user-round-minus'
  | 'user-round-plus'
  | 'user-round-search'
  | 'user-round-x'
  | 'user-search'
  | 'user-x'
  | 'users'
  | 'users-round'
  | 'utensils'
  | 'utensils-crossed'
  | 'video'
  | 'video-off'
  | 'videotape'
  | 'virus'
  | 'volume'
  | 'volume-1'
  | 'volume-2'
  | 'volume-x'
  | 'wallet'
  | 'wallet-cards'
  | 'wand'
  | 'wand-sparkles'
  | 'warehouse'
  | 'watch'
  | 'waypoints'
  | 'webhook'
  | 'wifi'
  | 'wifi-off'
  | 'wine'
  | 'workflow'
  | 'wrench'
  | 'x'
  | 'zap'
  | 'zap-off';
export type IconAlias =
  | 'accessibility'
  | 'alert-circle'
  | 'alert-triangle'
  | 'badge-alert'
  | 'badge-help'
  | 'bathroom'
  | 'bike'
  | 'blockquote'
  | 'book-marked'
  | 'building-2'
  | 'building-3'
  | 'building-4'
  | 'check-circle'
  | 'circle-alert'
  | 'circle-help'
  | 'circle-info'
  | 'code-2'
  | 'donate'
  | 'edit'
  | 'file-audio'
  | 'file-edit'
  | 'file-video'
  | 'filter'
  | 'fingerprint'
  | 'gauge-circle'
  | 'git-commit'
  | 'github'
  | 'gitlab'
  | 'hashtag'
  | 'heading'
  | 'home'
  | 'ice-cream'
  | 'image-crop'
  | 'link-2'
  | 'mail-question'
  | 'mail-warning'
  | 'menu-square'
  | 'message-square-warning'
  | 'more-horizontal'
  | 'more-vertical'
  | 'music'
  | 'music-2'
  | 'navigation-2'
  | 'nodes'
  | 'octagon-alert'
  | 'palmtree'
  | 'parking-square'
  | 'shield-alert'
  | 'sidebar'
  | 'sidebar-close'
  | 'sidebar-open'
  | 'star-filled'
  | 'store-icon'
  | 'terminal-square'
  | 'text'
  | 'train'
  | 'trash-2'
  | 'trees-icon'
  | 'triangle-alert'
  | 'unlock'
  | 'video-call'
  | 'vpn';
export const ICON_NAMES: readonly IconName[] = ["activity","alarm-clock","ambulance","aperture","api","app-window","app-window-mac","apple","armchair","arrow-down","arrow-down-left","arrow-left","arrow-left-right","arrow-right","arrow-up","arrow-up-right","at-sign","atom","audio-lines","award","backpack","badge","badge-check","badge-dollar-sign","badge-exclamation-point","badge-info","badge-percent","badge-question-mark","ban","bandage","banknote","barcode","bath","battery","battery-charging","bed","bed-double","beef","beer","bell","bell-check","bell-dot","bell-minus","bell-off","bell-plus","bell-ring","binary","binoculars","blocks","bluetooth","bone","book","book-bookmark","book-open","book-open-check","book-plus","book-search","book-text","bookmark","bookmark-check","bookmark-plus","bot","box","boxes","braces","brackets","brain","brain-circuit","briefcase","briefcase-business","briefcase-medical","brush","bug","bug-off","building","building-complex","bus","cake","calculator","calendar","calendar-check","calendar-clock","calendar-days","calendar-plus","calendar-x","camera","camera-off","car","car-front","carrot","certificate","chart-area","chart-bar","chart-line","chart-network","chart-no-axes-column","chart-no-axes-combined","chart-no-axes-gantt","chart-pie","chart-scatter","chart-spline","check","check-check","chef-hat","chess-bishop","chess-king","chess-knight","chess-pawn","chess-queen","chess-rook","chevron-down","chevron-left","chevron-right","chevron-up","chevrons-down","chevrons-left","chevrons-right","chevrons-up","circle-check","circle-check-big","circle-dollar-sign","circle-exclamation-point","circle-gauge","circle-pause","circle-play","circle-question-mark","circle-user","circle-x","clapperboard","clipboard","clipboard-check","clipboard-copy","clipboard-list","clipboard-pen","clipboard-plus","clipboard-pulse","clock","clock-3","cloud","cloud-check","cloud-cog","cloud-download","cloud-off","cloud-sun","cloud-upload","code","code-xml","coffee","coins","columns-2","command","compass","computer","contact","contact-round","container","contrast","cookie","cooking-pot","copy","cpu","credit-card","credit-card-check","credit-card-minus","credit-card-plus","credit-card-x","crop","cross","crosshair","crown","cup-soda","database","database-backup","database-zap","dice-1","dice-2","dice-3","dice-4","dice-5","dice-6","dices","dna","door-closed","door-open","download","droplet","droplets","earth","earth-lock","eighth-note","eighth-notes","ellipsis","ellipsis-vertical","eraser","expand","external-link","eye","eye-closed","eye-off","fence","file","file-chart-column","file-chart-line","file-check","file-code","file-headphone","file-image","file-lock","file-minus","file-pen","file-play","file-plus","file-search","file-spreadsheet","file-text","file-user","film","fingerprint-pattern","fish","flag","flag-triangle-right","flame","flask-conical","focus","folder","folder-check","folder-git","folder-lock","folder-open","folder-plus","folder-search","footprints","fuel","funnel","gallery-horizontal","gallery-vertical","gamepad","gamepad-2","gamepad-directional","gauge","gem","germ","ghost","gift","git-branch","git-commit-horizontal","git-merge","git-pull-request","glass-water","globe","globe-lock","gpu","graduation-cap","grid-2x2","grid-3x3","hammer","hand","hand-coins","hand-heart","hand-helping","handshake","hard-drive","hash","headphones","headset","heart","heart-crack","heart-handshake","heart-pulse","highlighter","hospital","hotel","hourglass","house","houses","ice-cream-cone","id-card","image","image-down","image-minus","image-play","image-plus","image-sparkles","image-up","images","inbox","info","joystick","kanban","key","key-round","key-square","keyboard","lamp","landmark","laptop","layout-dashboard","layout-grid","layout-list","layout-template","leaf","lectern","letter-h","library","library-big","lightbulb","lightbulb-off","link","link-horizontal","list","list-check","list-filter","list-ordered","list-plus","list-todo","loader","loader-circle","loader-pinwheel","locate","locate-fixed","locate-off","lock","lock-keyhole","lock-keyhole-open","lock-open","log-in","log-out","luggage","mail","mail-check","mail-exclamation-point","mail-open","mail-plus","mail-question-mark","mail-x","map","map-minus","map-pin","map-pin-check","map-pin-house","map-pin-off","map-pin-plus","map-pin-search","map-pinned","map-pins","map-plus","maximize","medal","megaphone","memory-stick","menu","message-circle","message-circle-heart","message-square","message-square-exclamation-point","message-square-plus","message-square-reply","message-square-share","message-square-text","messages-circle","messages-square","mic","mic-off","mic-vocal","microscope","milk","minimize","minus","monitor","monitor-cog","monitor-dot","monitor-sun","moon","moon-star","mountain","mountain-snow","mouse","move-up-right","navigation","navigation-vertical","network","network-off","newspaper","notebook","notebook-pen","notebook-tabs","octagon-exclamation-point","orbit","package","package-check","package-minus","package-open","package-plus","package-search","package-x","paintbrush","palette","panel-bottom","panel-left","panel-left-close","panel-left-open","panel-right","panel-top","panels-top-left","parentheses","party-popper","passport","pause","pen","pen-line","pencil","pencil-line","pencil-ruler","percent","person-cycling","person-wheelchair-mobility","phone","phone-call","phone-incoming","phone-missed","phone-off","phone-outgoing","pill","pill-bottle","pizza","plane","plane-landing","plane-takeoff","play","plus","podium","presentation","printer","projector","qr-code","quote","radio","receipt","receipt-indian-rupee","receipt-text","redo-2","refresh-cw","rocket","rotate-ccw","rotate-cw","route","route-off","rows-2","rss","ruler","salad","sandwich","save","scale","scan","scan-barcode","scan-eye","scan-face","scan-heart","scan-qr-code","scan-search","school","search","search-check","search-x","send","send-horizontal","server","server-cog","server-crash","server-off","settings","settings-2","share","share-2","shield","shield-ban","shield-check","shield-exclamation-point","shield-off","shield-plus","shield-user","shield-x","ship","ship-wheel","shirt","shopping-bag","shopping-basket","shopping-cart","shopping-cart-minus","shopping-cart-plus","shower-head","shrink","sigma","signpost","signpost-big","skull","sliders-horizontal","smartphone","sofa","soup","sparkles","sprout","square-letter-p","square-menu","square-pen","square-terminal","star","star-half","stethoscope","store","sun","sun-medium","sun-moon","swords","syringe","table","table-properties","tablet","tablets","tag","tags","target","tent","tent-tree","terminal","test-tube","text-align-start","text-cursor","text-quote","thermometer","thermometer-snowflake","thermometer-sun","thumbs-down","thumbs-up","ticket","ticket-check","ticket-percent","timer","train-front","tram-front","trash","tree-deciduous","tree-palm","trees","trending-down","trending-up","triangle-exclamation-point","trophy","truck","truck-electric","undo-2","university","upload","user","user-check","user-cog","user-minus","user-pen","user-plus","user-round","user-round-check","user-round-cog","user-round-minus","user-round-plus","user-round-search","user-round-x","user-search","user-x","users","users-round","utensils","utensils-crossed","video","video-off","videotape","virus","volume","volume-1","volume-2","volume-x","wallet","wallet-cards","wand","wand-sparkles","warehouse","watch","waypoints","webhook","wifi","wifi-off","wine","workflow","wrench","x","zap","zap-off"];
export const ALIASES: Readonly<Record<IconAlias, { to: IconName; variant?: 'solid' }>> = {"menu-square":{"to":"square-menu"},"sidebar":{"to":"panel-left"},"sidebar-open":{"to":"panel-left-open"},"sidebar-close":{"to":"panel-left-close"},"filter":{"to":"funnel"},"more-horizontal":{"to":"ellipsis"},"more-vertical":{"to":"ellipsis-vertical"},"edit":{"to":"square-pen"},"trash-2":{"to":"trash"},"check-circle":{"to":"circle-check-big"},"circle-alert":{"to":"circle-exclamation-point"},"circle-help":{"to":"circle-question-mark"},"circle-info":{"to":"info"},"alert-circle":{"to":"circle-exclamation-point"},"alert-triangle":{"to":"triangle-exclamation-point"},"triangle-alert":{"to":"triangle-exclamation-point"},"octagon-alert":{"to":"octagon-exclamation-point"},"badge-alert":{"to":"badge-exclamation-point"},"badge-help":{"to":"badge-question-mark"},"shield-alert":{"to":"shield-exclamation-point"},"fingerprint":{"to":"fingerprint-pattern"},"unlock":{"to":"lock-open"},"mail-warning":{"to":"mail-exclamation-point"},"mail-question":{"to":"mail-question-mark"},"message-square-warning":{"to":"message-square-exclamation-point"},"video-call":{"to":"video"},"store-icon":{"to":"store"},"star-filled":{"to":"star","variant":"solid"},"gauge-circle":{"to":"circle-gauge"},"file-edit":{"to":"file-pen"},"file-video":{"to":"file-play"},"file-audio":{"to":"file-headphone"},"book-marked":{"to":"book-bookmark"},"text":{"to":"text-align-start"},"heading":{"to":"letter-h"},"blockquote":{"to":"text-quote"},"navigation-2":{"to":"navigation-vertical"},"bike":{"to":"person-cycling"},"train":{"to":"tram-front"},"accessibility":{"to":"person-wheelchair-mobility"},"ice-cream":{"to":"ice-cream-cone"},"building-2":{"to":"building-complex"},"building-3":{"to":"building"},"building-4":{"to":"building-complex"},"bathroom":{"to":"shower-head"},"parking-square":{"to":"square-letter-p"},"trees-icon":{"to":"trees"},"palmtree":{"to":"tree-palm"},"hashtag":{"to":"hash"},"link-2":{"to":"link-horizontal"},"code-2":{"to":"code-xml"},"terminal-square":{"to":"square-terminal"},"git-commit":{"to":"git-commit-horizontal"},"github":{"to":"folder-git"},"gitlab":{"to":"folder-git"},"nodes":{"to":"chart-network"},"image-crop":{"to":"crop"},"music":{"to":"eighth-notes"},"music-2":{"to":"eighth-note"},"vpn":{"to":"globe-lock"},"home":{"to":"house"},"donate":{"to":"hand-coins"}} as any;
const L: Record<IconName, () => Promise<{ default: IconDef }>> = {
  'activity': () => import('./icons/activity'),
  'alarm-clock': () => import('./icons/alarm-clock'),
  'ambulance': () => import('./icons/ambulance'),
  'aperture': () => import('./icons/aperture'),
  'api': () => import('./icons/api'),
  'app-window': () => import('./icons/app-window'),
  'app-window-mac': () => import('./icons/app-window-mac'),
  'apple': () => import('./icons/apple'),
  'armchair': () => import('./icons/armchair'),
  'arrow-down': () => import('./icons/arrow-down'),
  'arrow-down-left': () => import('./icons/arrow-down-left'),
  'arrow-left': () => import('./icons/arrow-left'),
  'arrow-left-right': () => import('./icons/arrow-left-right'),
  'arrow-right': () => import('./icons/arrow-right'),
  'arrow-up': () => import('./icons/arrow-up'),
  'arrow-up-right': () => import('./icons/arrow-up-right'),
  'at-sign': () => import('./icons/at-sign'),
  'atom': () => import('./icons/atom'),
  'audio-lines': () => import('./icons/audio-lines'),
  'award': () => import('./icons/award'),
  'backpack': () => import('./icons/backpack'),
  'badge': () => import('./icons/badge'),
  'badge-check': () => import('./icons/badge-check'),
  'badge-dollar-sign': () => import('./icons/badge-dollar-sign'),
  'badge-exclamation-point': () => import('./icons/badge-exclamation-point'),
  'badge-info': () => import('./icons/badge-info'),
  'badge-percent': () => import('./icons/badge-percent'),
  'badge-question-mark': () => import('./icons/badge-question-mark'),
  'ban': () => import('./icons/ban'),
  'bandage': () => import('./icons/bandage'),
  'banknote': () => import('./icons/banknote'),
  'barcode': () => import('./icons/barcode'),
  'bath': () => import('./icons/bath'),
  'battery': () => import('./icons/battery'),
  'battery-charging': () => import('./icons/battery-charging'),
  'bed': () => import('./icons/bed'),
  'bed-double': () => import('./icons/bed-double'),
  'beef': () => import('./icons/beef'),
  'beer': () => import('./icons/beer'),
  'bell': () => import('./icons/bell'),
  'bell-check': () => import('./icons/bell-check'),
  'bell-dot': () => import('./icons/bell-dot'),
  'bell-minus': () => import('./icons/bell-minus'),
  'bell-off': () => import('./icons/bell-off'),
  'bell-plus': () => import('./icons/bell-plus'),
  'bell-ring': () => import('./icons/bell-ring'),
  'binary': () => import('./icons/binary'),
  'binoculars': () => import('./icons/binoculars'),
  'blocks': () => import('./icons/blocks'),
  'bluetooth': () => import('./icons/bluetooth'),
  'bone': () => import('./icons/bone'),
  'book': () => import('./icons/book'),
  'book-bookmark': () => import('./icons/book-bookmark'),
  'book-open': () => import('./icons/book-open'),
  'book-open-check': () => import('./icons/book-open-check'),
  'book-plus': () => import('./icons/book-plus'),
  'book-search': () => import('./icons/book-search'),
  'book-text': () => import('./icons/book-text'),
  'bookmark': () => import('./icons/bookmark'),
  'bookmark-check': () => import('./icons/bookmark-check'),
  'bookmark-plus': () => import('./icons/bookmark-plus'),
  'bot': () => import('./icons/bot'),
  'box': () => import('./icons/box'),
  'boxes': () => import('./icons/boxes'),
  'braces': () => import('./icons/braces'),
  'brackets': () => import('./icons/brackets'),
  'brain': () => import('./icons/brain'),
  'brain-circuit': () => import('./icons/brain-circuit'),
  'briefcase': () => import('./icons/briefcase'),
  'briefcase-business': () => import('./icons/briefcase-business'),
  'briefcase-medical': () => import('./icons/briefcase-medical'),
  'brush': () => import('./icons/brush'),
  'bug': () => import('./icons/bug'),
  'bug-off': () => import('./icons/bug-off'),
  'building': () => import('./icons/building'),
  'building-complex': () => import('./icons/building-complex'),
  'bus': () => import('./icons/bus'),
  'cake': () => import('./icons/cake'),
  'calculator': () => import('./icons/calculator'),
  'calendar': () => import('./icons/calendar'),
  'calendar-check': () => import('./icons/calendar-check'),
  'calendar-clock': () => import('./icons/calendar-clock'),
  'calendar-days': () => import('./icons/calendar-days'),
  'calendar-plus': () => import('./icons/calendar-plus'),
  'calendar-x': () => import('./icons/calendar-x'),
  'camera': () => import('./icons/camera'),
  'camera-off': () => import('./icons/camera-off'),
  'car': () => import('./icons/car'),
  'car-front': () => import('./icons/car-front'),
  'carrot': () => import('./icons/carrot'),
  'certificate': () => import('./icons/certificate'),
  'chart-area': () => import('./icons/chart-area'),
  'chart-bar': () => import('./icons/chart-bar'),
  'chart-line': () => import('./icons/chart-line'),
  'chart-network': () => import('./icons/chart-network'),
  'chart-no-axes-column': () => import('./icons/chart-no-axes-column'),
  'chart-no-axes-combined': () => import('./icons/chart-no-axes-combined'),
  'chart-no-axes-gantt': () => import('./icons/chart-no-axes-gantt'),
  'chart-pie': () => import('./icons/chart-pie'),
  'chart-scatter': () => import('./icons/chart-scatter'),
  'chart-spline': () => import('./icons/chart-spline'),
  'check': () => import('./icons/check'),
  'check-check': () => import('./icons/check-check'),
  'chef-hat': () => import('./icons/chef-hat'),
  'chess-bishop': () => import('./icons/chess-bishop'),
  'chess-king': () => import('./icons/chess-king'),
  'chess-knight': () => import('./icons/chess-knight'),
  'chess-pawn': () => import('./icons/chess-pawn'),
  'chess-queen': () => import('./icons/chess-queen'),
  'chess-rook': () => import('./icons/chess-rook'),
  'chevron-down': () => import('./icons/chevron-down'),
  'chevron-left': () => import('./icons/chevron-left'),
  'chevron-right': () => import('./icons/chevron-right'),
  'chevron-up': () => import('./icons/chevron-up'),
  'chevrons-down': () => import('./icons/chevrons-down'),
  'chevrons-left': () => import('./icons/chevrons-left'),
  'chevrons-right': () => import('./icons/chevrons-right'),
  'chevrons-up': () => import('./icons/chevrons-up'),
  'circle-check': () => import('./icons/circle-check'),
  'circle-check-big': () => import('./icons/circle-check-big'),
  'circle-dollar-sign': () => import('./icons/circle-dollar-sign'),
  'circle-exclamation-point': () => import('./icons/circle-exclamation-point'),
  'circle-gauge': () => import('./icons/circle-gauge'),
  'circle-pause': () => import('./icons/circle-pause'),
  'circle-play': () => import('./icons/circle-play'),
  'circle-question-mark': () => import('./icons/circle-question-mark'),
  'circle-user': () => import('./icons/circle-user'),
  'circle-x': () => import('./icons/circle-x'),
  'clapperboard': () => import('./icons/clapperboard'),
  'clipboard': () => import('./icons/clipboard'),
  'clipboard-check': () => import('./icons/clipboard-check'),
  'clipboard-copy': () => import('./icons/clipboard-copy'),
  'clipboard-list': () => import('./icons/clipboard-list'),
  'clipboard-pen': () => import('./icons/clipboard-pen'),
  'clipboard-plus': () => import('./icons/clipboard-plus'),
  'clipboard-pulse': () => import('./icons/clipboard-pulse'),
  'clock': () => import('./icons/clock'),
  'clock-3': () => import('./icons/clock-3'),
  'cloud': () => import('./icons/cloud'),
  'cloud-check': () => import('./icons/cloud-check'),
  'cloud-cog': () => import('./icons/cloud-cog'),
  'cloud-download': () => import('./icons/cloud-download'),
  'cloud-off': () => import('./icons/cloud-off'),
  'cloud-sun': () => import('./icons/cloud-sun'),
  'cloud-upload': () => import('./icons/cloud-upload'),
  'code': () => import('./icons/code'),
  'code-xml': () => import('./icons/code-xml'),
  'coffee': () => import('./icons/coffee'),
  'coins': () => import('./icons/coins'),
  'columns-2': () => import('./icons/columns-2'),
  'command': () => import('./icons/command'),
  'compass': () => import('./icons/compass'),
  'computer': () => import('./icons/computer'),
  'contact': () => import('./icons/contact'),
  'contact-round': () => import('./icons/contact-round'),
  'container': () => import('./icons/container'),
  'contrast': () => import('./icons/contrast'),
  'cookie': () => import('./icons/cookie'),
  'cooking-pot': () => import('./icons/cooking-pot'),
  'copy': () => import('./icons/copy'),
  'cpu': () => import('./icons/cpu'),
  'credit-card': () => import('./icons/credit-card'),
  'credit-card-check': () => import('./icons/credit-card-check'),
  'credit-card-minus': () => import('./icons/credit-card-minus'),
  'credit-card-plus': () => import('./icons/credit-card-plus'),
  'credit-card-x': () => import('./icons/credit-card-x'),
  'crop': () => import('./icons/crop'),
  'cross': () => import('./icons/cross'),
  'crosshair': () => import('./icons/crosshair'),
  'crown': () => import('./icons/crown'),
  'cup-soda': () => import('./icons/cup-soda'),
  'database': () => import('./icons/database'),
  'database-backup': () => import('./icons/database-backup'),
  'database-zap': () => import('./icons/database-zap'),
  'dice-1': () => import('./icons/dice-1'),
  'dice-2': () => import('./icons/dice-2'),
  'dice-3': () => import('./icons/dice-3'),
  'dice-4': () => import('./icons/dice-4'),
  'dice-5': () => import('./icons/dice-5'),
  'dice-6': () => import('./icons/dice-6'),
  'dices': () => import('./icons/dices'),
  'dna': () => import('./icons/dna'),
  'door-closed': () => import('./icons/door-closed'),
  'door-open': () => import('./icons/door-open'),
  'download': () => import('./icons/download'),
  'droplet': () => import('./icons/droplet'),
  'droplets': () => import('./icons/droplets'),
  'earth': () => import('./icons/earth'),
  'earth-lock': () => import('./icons/earth-lock'),
  'eighth-note': () => import('./icons/eighth-note'),
  'eighth-notes': () => import('./icons/eighth-notes'),
  'ellipsis': () => import('./icons/ellipsis'),
  'ellipsis-vertical': () => import('./icons/ellipsis-vertical'),
  'eraser': () => import('./icons/eraser'),
  'expand': () => import('./icons/expand'),
  'external-link': () => import('./icons/external-link'),
  'eye': () => import('./icons/eye'),
  'eye-closed': () => import('./icons/eye-closed'),
  'eye-off': () => import('./icons/eye-off'),
  'fence': () => import('./icons/fence'),
  'file': () => import('./icons/file'),
  'file-chart-column': () => import('./icons/file-chart-column'),
  'file-chart-line': () => import('./icons/file-chart-line'),
  'file-check': () => import('./icons/file-check'),
  'file-code': () => import('./icons/file-code'),
  'file-headphone': () => import('./icons/file-headphone'),
  'file-image': () => import('./icons/file-image'),
  'file-lock': () => import('./icons/file-lock'),
  'file-minus': () => import('./icons/file-minus'),
  'file-pen': () => import('./icons/file-pen'),
  'file-play': () => import('./icons/file-play'),
  'file-plus': () => import('./icons/file-plus'),
  'file-search': () => import('./icons/file-search'),
  'file-spreadsheet': () => import('./icons/file-spreadsheet'),
  'file-text': () => import('./icons/file-text'),
  'file-user': () => import('./icons/file-user'),
  'film': () => import('./icons/film'),
  'fingerprint-pattern': () => import('./icons/fingerprint-pattern'),
  'fish': () => import('./icons/fish'),
  'flag': () => import('./icons/flag'),
  'flag-triangle-right': () => import('./icons/flag-triangle-right'),
  'flame': () => import('./icons/flame'),
  'flask-conical': () => import('./icons/flask-conical'),
  'focus': () => import('./icons/focus'),
  'folder': () => import('./icons/folder'),
  'folder-check': () => import('./icons/folder-check'),
  'folder-git': () => import('./icons/folder-git'),
  'folder-lock': () => import('./icons/folder-lock'),
  'folder-open': () => import('./icons/folder-open'),
  'folder-plus': () => import('./icons/folder-plus'),
  'folder-search': () => import('./icons/folder-search'),
  'footprints': () => import('./icons/footprints'),
  'fuel': () => import('./icons/fuel'),
  'funnel': () => import('./icons/funnel'),
  'gallery-horizontal': () => import('./icons/gallery-horizontal'),
  'gallery-vertical': () => import('./icons/gallery-vertical'),
  'gamepad': () => import('./icons/gamepad'),
  'gamepad-2': () => import('./icons/gamepad-2'),
  'gamepad-directional': () => import('./icons/gamepad-directional'),
  'gauge': () => import('./icons/gauge'),
  'gem': () => import('./icons/gem'),
  'germ': () => import('./icons/germ'),
  'ghost': () => import('./icons/ghost'),
  'gift': () => import('./icons/gift'),
  'git-branch': () => import('./icons/git-branch'),
  'git-commit-horizontal': () => import('./icons/git-commit-horizontal'),
  'git-merge': () => import('./icons/git-merge'),
  'git-pull-request': () => import('./icons/git-pull-request'),
  'glass-water': () => import('./icons/glass-water'),
  'globe': () => import('./icons/globe'),
  'globe-lock': () => import('./icons/globe-lock'),
  'gpu': () => import('./icons/gpu'),
  'graduation-cap': () => import('./icons/graduation-cap'),
  'grid-2x2': () => import('./icons/grid-2x2'),
  'grid-3x3': () => import('./icons/grid-3x3'),
  'hammer': () => import('./icons/hammer'),
  'hand': () => import('./icons/hand'),
  'hand-coins': () => import('./icons/hand-coins'),
  'hand-heart': () => import('./icons/hand-heart'),
  'hand-helping': () => import('./icons/hand-helping'),
  'handshake': () => import('./icons/handshake'),
  'hard-drive': () => import('./icons/hard-drive'),
  'hash': () => import('./icons/hash'),
  'headphones': () => import('./icons/headphones'),
  'headset': () => import('./icons/headset'),
  'heart': () => import('./icons/heart'),
  'heart-crack': () => import('./icons/heart-crack'),
  'heart-handshake': () => import('./icons/heart-handshake'),
  'heart-pulse': () => import('./icons/heart-pulse'),
  'highlighter': () => import('./icons/highlighter'),
  'hospital': () => import('./icons/hospital'),
  'hotel': () => import('./icons/hotel'),
  'hourglass': () => import('./icons/hourglass'),
  'house': () => import('./icons/house'),
  'houses': () => import('./icons/houses'),
  'ice-cream-cone': () => import('./icons/ice-cream-cone'),
  'id-card': () => import('./icons/id-card'),
  'image': () => import('./icons/image'),
  'image-down': () => import('./icons/image-down'),
  'image-minus': () => import('./icons/image-minus'),
  'image-play': () => import('./icons/image-play'),
  'image-plus': () => import('./icons/image-plus'),
  'image-sparkles': () => import('./icons/image-sparkles'),
  'image-up': () => import('./icons/image-up'),
  'images': () => import('./icons/images'),
  'inbox': () => import('./icons/inbox'),
  'info': () => import('./icons/info'),
  'joystick': () => import('./icons/joystick'),
  'kanban': () => import('./icons/kanban'),
  'key': () => import('./icons/key'),
  'key-round': () => import('./icons/key-round'),
  'key-square': () => import('./icons/key-square'),
  'keyboard': () => import('./icons/keyboard'),
  'lamp': () => import('./icons/lamp'),
  'landmark': () => import('./icons/landmark'),
  'laptop': () => import('./icons/laptop'),
  'layout-dashboard': () => import('./icons/layout-dashboard'),
  'layout-grid': () => import('./icons/layout-grid'),
  'layout-list': () => import('./icons/layout-list'),
  'layout-template': () => import('./icons/layout-template'),
  'leaf': () => import('./icons/leaf'),
  'lectern': () => import('./icons/lectern'),
  'letter-h': () => import('./icons/letter-h'),
  'library': () => import('./icons/library'),
  'library-big': () => import('./icons/library-big'),
  'lightbulb': () => import('./icons/lightbulb'),
  'lightbulb-off': () => import('./icons/lightbulb-off'),
  'link': () => import('./icons/link'),
  'link-horizontal': () => import('./icons/link-horizontal'),
  'list': () => import('./icons/list'),
  'list-check': () => import('./icons/list-check'),
  'list-filter': () => import('./icons/list-filter'),
  'list-ordered': () => import('./icons/list-ordered'),
  'list-plus': () => import('./icons/list-plus'),
  'list-todo': () => import('./icons/list-todo'),
  'loader': () => import('./icons/loader'),
  'loader-circle': () => import('./icons/loader-circle'),
  'loader-pinwheel': () => import('./icons/loader-pinwheel'),
  'locate': () => import('./icons/locate'),
  'locate-fixed': () => import('./icons/locate-fixed'),
  'locate-off': () => import('./icons/locate-off'),
  'lock': () => import('./icons/lock'),
  'lock-keyhole': () => import('./icons/lock-keyhole'),
  'lock-keyhole-open': () => import('./icons/lock-keyhole-open'),
  'lock-open': () => import('./icons/lock-open'),
  'log-in': () => import('./icons/log-in'),
  'log-out': () => import('./icons/log-out'),
  'luggage': () => import('./icons/luggage'),
  'mail': () => import('./icons/mail'),
  'mail-check': () => import('./icons/mail-check'),
  'mail-exclamation-point': () => import('./icons/mail-exclamation-point'),
  'mail-open': () => import('./icons/mail-open'),
  'mail-plus': () => import('./icons/mail-plus'),
  'mail-question-mark': () => import('./icons/mail-question-mark'),
  'mail-x': () => import('./icons/mail-x'),
  'map': () => import('./icons/map'),
  'map-minus': () => import('./icons/map-minus'),
  'map-pin': () => import('./icons/map-pin'),
  'map-pin-check': () => import('./icons/map-pin-check'),
  'map-pin-house': () => import('./icons/map-pin-house'),
  'map-pin-off': () => import('./icons/map-pin-off'),
  'map-pin-plus': () => import('./icons/map-pin-plus'),
  'map-pin-search': () => import('./icons/map-pin-search'),
  'map-pinned': () => import('./icons/map-pinned'),
  'map-pins': () => import('./icons/map-pins'),
  'map-plus': () => import('./icons/map-plus'),
  'maximize': () => import('./icons/maximize'),
  'medal': () => import('./icons/medal'),
  'megaphone': () => import('./icons/megaphone'),
  'memory-stick': () => import('./icons/memory-stick'),
  'menu': () => import('./icons/menu'),
  'message-circle': () => import('./icons/message-circle'),
  'message-circle-heart': () => import('./icons/message-circle-heart'),
  'message-square': () => import('./icons/message-square'),
  'message-square-exclamation-point': () => import('./icons/message-square-exclamation-point'),
  'message-square-plus': () => import('./icons/message-square-plus'),
  'message-square-reply': () => import('./icons/message-square-reply'),
  'message-square-share': () => import('./icons/message-square-share'),
  'message-square-text': () => import('./icons/message-square-text'),
  'messages-circle': () => import('./icons/messages-circle'),
  'messages-square': () => import('./icons/messages-square'),
  'mic': () => import('./icons/mic'),
  'mic-off': () => import('./icons/mic-off'),
  'mic-vocal': () => import('./icons/mic-vocal'),
  'microscope': () => import('./icons/microscope'),
  'milk': () => import('./icons/milk'),
  'minimize': () => import('./icons/minimize'),
  'minus': () => import('./icons/minus'),
  'monitor': () => import('./icons/monitor'),
  'monitor-cog': () => import('./icons/monitor-cog'),
  'monitor-dot': () => import('./icons/monitor-dot'),
  'monitor-sun': () => import('./icons/monitor-sun'),
  'moon': () => import('./icons/moon'),
  'moon-star': () => import('./icons/moon-star'),
  'mountain': () => import('./icons/mountain'),
  'mountain-snow': () => import('./icons/mountain-snow'),
  'mouse': () => import('./icons/mouse'),
  'move-up-right': () => import('./icons/move-up-right'),
  'navigation': () => import('./icons/navigation'),
  'navigation-vertical': () => import('./icons/navigation-vertical'),
  'network': () => import('./icons/network'),
  'network-off': () => import('./icons/network-off'),
  'newspaper': () => import('./icons/newspaper'),
  'notebook': () => import('./icons/notebook'),
  'notebook-pen': () => import('./icons/notebook-pen'),
  'notebook-tabs': () => import('./icons/notebook-tabs'),
  'octagon-exclamation-point': () => import('./icons/octagon-exclamation-point'),
  'orbit': () => import('./icons/orbit'),
  'package': () => import('./icons/package'),
  'package-check': () => import('./icons/package-check'),
  'package-minus': () => import('./icons/package-minus'),
  'package-open': () => import('./icons/package-open'),
  'package-plus': () => import('./icons/package-plus'),
  'package-search': () => import('./icons/package-search'),
  'package-x': () => import('./icons/package-x'),
  'paintbrush': () => import('./icons/paintbrush'),
  'palette': () => import('./icons/palette'),
  'panel-bottom': () => import('./icons/panel-bottom'),
  'panel-left': () => import('./icons/panel-left'),
  'panel-left-close': () => import('./icons/panel-left-close'),
  'panel-left-open': () => import('./icons/panel-left-open'),
  'panel-right': () => import('./icons/panel-right'),
  'panel-top': () => import('./icons/panel-top'),
  'panels-top-left': () => import('./icons/panels-top-left'),
  'parentheses': () => import('./icons/parentheses'),
  'party-popper': () => import('./icons/party-popper'),
  'passport': () => import('./icons/passport'),
  'pause': () => import('./icons/pause'),
  'pen': () => import('./icons/pen'),
  'pen-line': () => import('./icons/pen-line'),
  'pencil': () => import('./icons/pencil'),
  'pencil-line': () => import('./icons/pencil-line'),
  'pencil-ruler': () => import('./icons/pencil-ruler'),
  'percent': () => import('./icons/percent'),
  'person-cycling': () => import('./icons/person-cycling'),
  'person-wheelchair-mobility': () => import('./icons/person-wheelchair-mobility'),
  'phone': () => import('./icons/phone'),
  'phone-call': () => import('./icons/phone-call'),
  'phone-incoming': () => import('./icons/phone-incoming'),
  'phone-missed': () => import('./icons/phone-missed'),
  'phone-off': () => import('./icons/phone-off'),
  'phone-outgoing': () => import('./icons/phone-outgoing'),
  'pill': () => import('./icons/pill'),
  'pill-bottle': () => import('./icons/pill-bottle'),
  'pizza': () => import('./icons/pizza'),
  'plane': () => import('./icons/plane'),
  'plane-landing': () => import('./icons/plane-landing'),
  'plane-takeoff': () => import('./icons/plane-takeoff'),
  'play': () => import('./icons/play'),
  'plus': () => import('./icons/plus'),
  'podium': () => import('./icons/podium'),
  'presentation': () => import('./icons/presentation'),
  'printer': () => import('./icons/printer'),
  'projector': () => import('./icons/projector'),
  'qr-code': () => import('./icons/qr-code'),
  'quote': () => import('./icons/quote'),
  'radio': () => import('./icons/radio'),
  'receipt': () => import('./icons/receipt'),
  'receipt-indian-rupee': () => import('./icons/receipt-indian-rupee'),
  'receipt-text': () => import('./icons/receipt-text'),
  'redo-2': () => import('./icons/redo-2'),
  'refresh-cw': () => import('./icons/refresh-cw'),
  'rocket': () => import('./icons/rocket'),
  'rotate-ccw': () => import('./icons/rotate-ccw'),
  'rotate-cw': () => import('./icons/rotate-cw'),
  'route': () => import('./icons/route'),
  'route-off': () => import('./icons/route-off'),
  'rows-2': () => import('./icons/rows-2'),
  'rss': () => import('./icons/rss'),
  'ruler': () => import('./icons/ruler'),
  'salad': () => import('./icons/salad'),
  'sandwich': () => import('./icons/sandwich'),
  'save': () => import('./icons/save'),
  'scale': () => import('./icons/scale'),
  'scan': () => import('./icons/scan'),
  'scan-barcode': () => import('./icons/scan-barcode'),
  'scan-eye': () => import('./icons/scan-eye'),
  'scan-face': () => import('./icons/scan-face'),
  'scan-heart': () => import('./icons/scan-heart'),
  'scan-qr-code': () => import('./icons/scan-qr-code'),
  'scan-search': () => import('./icons/scan-search'),
  'school': () => import('./icons/school'),
  'search': () => import('./icons/search'),
  'search-check': () => import('./icons/search-check'),
  'search-x': () => import('./icons/search-x'),
  'send': () => import('./icons/send'),
  'send-horizontal': () => import('./icons/send-horizontal'),
  'server': () => import('./icons/server'),
  'server-cog': () => import('./icons/server-cog'),
  'server-crash': () => import('./icons/server-crash'),
  'server-off': () => import('./icons/server-off'),
  'settings': () => import('./icons/settings'),
  'settings-2': () => import('./icons/settings-2'),
  'share': () => import('./icons/share'),
  'share-2': () => import('./icons/share-2'),
  'shield': () => import('./icons/shield'),
  'shield-ban': () => import('./icons/shield-ban'),
  'shield-check': () => import('./icons/shield-check'),
  'shield-exclamation-point': () => import('./icons/shield-exclamation-point'),
  'shield-off': () => import('./icons/shield-off'),
  'shield-plus': () => import('./icons/shield-plus'),
  'shield-user': () => import('./icons/shield-user'),
  'shield-x': () => import('./icons/shield-x'),
  'ship': () => import('./icons/ship'),
  'ship-wheel': () => import('./icons/ship-wheel'),
  'shirt': () => import('./icons/shirt'),
  'shopping-bag': () => import('./icons/shopping-bag'),
  'shopping-basket': () => import('./icons/shopping-basket'),
  'shopping-cart': () => import('./icons/shopping-cart'),
  'shopping-cart-minus': () => import('./icons/shopping-cart-minus'),
  'shopping-cart-plus': () => import('./icons/shopping-cart-plus'),
  'shower-head': () => import('./icons/shower-head'),
  'shrink': () => import('./icons/shrink'),
  'sigma': () => import('./icons/sigma'),
  'signpost': () => import('./icons/signpost'),
  'signpost-big': () => import('./icons/signpost-big'),
  'skull': () => import('./icons/skull'),
  'sliders-horizontal': () => import('./icons/sliders-horizontal'),
  'smartphone': () => import('./icons/smartphone'),
  'sofa': () => import('./icons/sofa'),
  'soup': () => import('./icons/soup'),
  'sparkles': () => import('./icons/sparkles'),
  'sprout': () => import('./icons/sprout'),
  'square-letter-p': () => import('./icons/square-letter-p'),
  'square-menu': () => import('./icons/square-menu'),
  'square-pen': () => import('./icons/square-pen'),
  'square-terminal': () => import('./icons/square-terminal'),
  'star': () => import('./icons/star'),
  'star-half': () => import('./icons/star-half'),
  'stethoscope': () => import('./icons/stethoscope'),
  'store': () => import('./icons/store'),
  'sun': () => import('./icons/sun'),
  'sun-medium': () => import('./icons/sun-medium'),
  'sun-moon': () => import('./icons/sun-moon'),
  'swords': () => import('./icons/swords'),
  'syringe': () => import('./icons/syringe'),
  'table': () => import('./icons/table'),
  'table-properties': () => import('./icons/table-properties'),
  'tablet': () => import('./icons/tablet'),
  'tablets': () => import('./icons/tablets'),
  'tag': () => import('./icons/tag'),
  'tags': () => import('./icons/tags'),
  'target': () => import('./icons/target'),
  'tent': () => import('./icons/tent'),
  'tent-tree': () => import('./icons/tent-tree'),
  'terminal': () => import('./icons/terminal'),
  'test-tube': () => import('./icons/test-tube'),
  'text-align-start': () => import('./icons/text-align-start'),
  'text-cursor': () => import('./icons/text-cursor'),
  'text-quote': () => import('./icons/text-quote'),
  'thermometer': () => import('./icons/thermometer'),
  'thermometer-snowflake': () => import('./icons/thermometer-snowflake'),
  'thermometer-sun': () => import('./icons/thermometer-sun'),
  'thumbs-down': () => import('./icons/thumbs-down'),
  'thumbs-up': () => import('./icons/thumbs-up'),
  'ticket': () => import('./icons/ticket'),
  'ticket-check': () => import('./icons/ticket-check'),
  'ticket-percent': () => import('./icons/ticket-percent'),
  'timer': () => import('./icons/timer'),
  'train-front': () => import('./icons/train-front'),
  'tram-front': () => import('./icons/tram-front'),
  'trash': () => import('./icons/trash'),
  'tree-deciduous': () => import('./icons/tree-deciduous'),
  'tree-palm': () => import('./icons/tree-palm'),
  'trees': () => import('./icons/trees'),
  'trending-down': () => import('./icons/trending-down'),
  'trending-up': () => import('./icons/trending-up'),
  'triangle-exclamation-point': () => import('./icons/triangle-exclamation-point'),
  'trophy': () => import('./icons/trophy'),
  'truck': () => import('./icons/truck'),
  'truck-electric': () => import('./icons/truck-electric'),
  'undo-2': () => import('./icons/undo-2'),
  'university': () => import('./icons/university'),
  'upload': () => import('./icons/upload'),
  'user': () => import('./icons/user'),
  'user-check': () => import('./icons/user-check'),
  'user-cog': () => import('./icons/user-cog'),
  'user-minus': () => import('./icons/user-minus'),
  'user-pen': () => import('./icons/user-pen'),
  'user-plus': () => import('./icons/user-plus'),
  'user-round': () => import('./icons/user-round'),
  'user-round-check': () => import('./icons/user-round-check'),
  'user-round-cog': () => import('./icons/user-round-cog'),
  'user-round-minus': () => import('./icons/user-round-minus'),
  'user-round-plus': () => import('./icons/user-round-plus'),
  'user-round-search': () => import('./icons/user-round-search'),
  'user-round-x': () => import('./icons/user-round-x'),
  'user-search': () => import('./icons/user-search'),
  'user-x': () => import('./icons/user-x'),
  'users': () => import('./icons/users'),
  'users-round': () => import('./icons/users-round'),
  'utensils': () => import('./icons/utensils'),
  'utensils-crossed': () => import('./icons/utensils-crossed'),
  'video': () => import('./icons/video'),
  'video-off': () => import('./icons/video-off'),
  'videotape': () => import('./icons/videotape'),
  'virus': () => import('./icons/virus'),
  'volume': () => import('./icons/volume'),
  'volume-1': () => import('./icons/volume-1'),
  'volume-2': () => import('./icons/volume-2'),
  'volume-x': () => import('./icons/volume-x'),
  'wallet': () => import('./icons/wallet'),
  'wallet-cards': () => import('./icons/wallet-cards'),
  'wand': () => import('./icons/wand'),
  'wand-sparkles': () => import('./icons/wand-sparkles'),
  'warehouse': () => import('./icons/warehouse'),
  'watch': () => import('./icons/watch'),
  'waypoints': () => import('./icons/waypoints'),
  'webhook': () => import('./icons/webhook'),
  'wifi': () => import('./icons/wifi'),
  'wifi-off': () => import('./icons/wifi-off'),
  'wine': () => import('./icons/wine'),
  'workflow': () => import('./icons/workflow'),
  'wrench': () => import('./icons/wrench'),
  'x': () => import('./icons/x'),
  'zap': () => import('./icons/zap'),
  'zap-off': () => import('./icons/zap-off'),
};
export function resolveName(name: string): IconName | null {
  if ((L as any)[name]) return name as IconName;
  const a = (ALIASES as any)[name];
  return a ? a.to : null;
}
export async function loadIcon(name: string): Promise<IconDef | null> {
  const n = resolveName(name);
  return n ? (await L[n]()).default : null;
}
