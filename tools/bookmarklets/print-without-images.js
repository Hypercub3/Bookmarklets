const ui=printLayout('print-without-images','Print Without Images',
  'img,picture,video,audio,iframe,embed,object,canvas,svg,input[type=image]{display:none!important}*,*::before,*::after{background-image:none!important;list-style-image:none!important}');
ui.status.textContent='Images and embedded media will be hidden in print. Screen content stays visible.';
