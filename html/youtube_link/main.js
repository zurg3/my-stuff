/*
yt - YouTube
ytm - YouTube Music
ppd - Piped
yy - ytify
iv - Invidious
*/

const {resize_input, is_valid_url, is_mobile, unique_array, copy_text, parse_data} = lib;

resize_input(document.getElementById('original_link'));

const input_block = document.getElementById('input');
const original_link = document.getElementById('original_link');

const video_option = document.getElementById('video_option');
const playlist_option = document.getElementById('playlist_option');

const video_links_block = document.getElementById('video_links');
const yt_video_link = document.getElementById('yt_video_link');
const ytm_video_link = document.getElementById('ytm_video_link');
const ppd_video_link = document.getElementById('ppd_video_link');
const yy_video_link = document.getElementById('yy_video_link');
const iv_video_link = document.getElementById('iv_video_link');

const playlist_links_block = document.getElementById('playlist_links');
const yt_playlist_link = document.getElementById('yt_playlist_link');
const ytm_playlist_link = document.getElementById('ytm_playlist_link');
const ppd_playlist_link = document.getElementById('ppd_playlist_link');
const yy_playlist_link = document.getElementById('yy_playlist_link');
const iv_playlist_link = document.getElementById('iv_playlist_link');

input_block.hidden = false;

const ppd_hosts = [
  'piped.video',
  'cf.piped.video',
  'az.piped.video',
  'piped.private.coffee',
  'piped.wireway.ch',
  'piped.ducks.party'
];
const yy_hosts = [
  'ytify.pp.ua',
  'ytify.netlify.app'
];
const iv_hosts = [
  'invi.susurrando.com',
  'yt.chocolatemoo53.com',
  'eu.yt.chocolatemoo53.com',
  'yt.omada.cafe',
  'invidious.schenkel.eti.br',
  'inv.miningtcup.me',
  'invidious.nerdvpn.de'
];

let video_id = '';
let playlist_id = '';

const yt_video = document.getElementById('yt_video');
const yt_iframe = document.createElement('iframe');

const iv_audio = document.getElementById('iv_audio');
const audio_info = document.getElementById('audio_info');
const audio_options = document.getElementById('audio_options');
const copy_audio_name_button = document.getElementById('copy_audio_name_button');
const audio_repeat_option = document.getElementById('audio_repeat_option');
const audio_player = document.createElement('audio');

function convert() {
  const trimmed_link = original_link.value.trim();

  if (trimmed_link && is_valid_url(trimmed_link)) {
    const original_url = new URL(trimmed_link);
    const params = Object.fromEntries(original_url.searchParams.entries());

    let valid_url;

    if (['www.youtube.com', 'm.youtube.com', 'music.youtube.com', ...ppd_hosts, ...iv_hosts].includes(original_url.host) && (params.v || params.list)) {
      valid_url = true;
      video_id = video_option.checked ? params.v : '';
      playlist_id = playlist_option.checked ? params.list : '';
    }
    else if (original_url.host === 'youtu.be' && original_url.search) {
      valid_url = true;
      video_id = original_url.pathname.split('/')[1];
      playlist_id = '';
    }
    else if (['www.youtube.com', 'm.youtube.com', 'youtube.com'].includes(original_url.host) && ['/shorts/', '/live/', '/embed/'].some(path => original_url.pathname.search(path) === 0)) {
      valid_url = true;
      video_id = original_url.pathname.split('/')[2];
      playlist_id = '';
    }
    else if (yy_hosts.includes(original_url.host) && (params.s || params.playlist)) {
      valid_url = true;
      video_id = video_option.checked ? params.s : '';
      playlist_id = playlist_option.checked ? params.playlist : '';
    }
    else if (iv_hosts.includes(original_url.host) && ['/embed/'].some(path => original_url.pathname.search(path) === 0)) {
      valid_url = true;
      video_id = original_url.pathname.split('/')[2];
      playlist_id = '';
    }
    else {
      valid_url = false;
      alert('Invalid URL');
    }

    if (valid_url) {
      clear_output();
      remove_video();
      remove_audio();

      if (video_id) {
        const yt_url = `https://youtu.be/${video_id}`;
        const ytm_url = `https://music.youtube.com/watch?v=${video_id}`;
        const ppd_url = `https://${ppd_hosts[0]}/watch?v=${video_id}`;
        const yy_url = `https://${yy_hosts[0]}/?s=${video_id}`;
        const iv_url = `https://${iv_hosts[0]}/watch?v=${video_id}`;

        video_links_block.hidden = false;

        yt_video_link.innerHTML = `<a href="${yt_url}" target="_blank">${yt_url}</a>`;
        ytm_video_link.innerHTML = `<a href="${ytm_url}" target="_blank">${ytm_url}</a>`;
        ppd_video_link.innerHTML = `<a href="${ppd_url}" target="_blank">${ppd_url}</a>`;
        yy_video_link.innerHTML = `<a href="${yy_url}" target="_blank">${yy_url}</a>`;
        iv_video_link.innerHTML = `<a href="${iv_url}" target="_blank">${iv_url}</a>`;
      }

      if (playlist_id) {
        const yt_url = `https://www.youtube.com/playlist?list=${playlist_id}`;
        const ytm_url = `https://music.youtube.com/playlist?list=${playlist_id}`;
        const ppd_url = `https://${ppd_hosts[0]}/playlist?list=${playlist_id}`;
        const yy_url = `https://${yy_hosts[0]}/?playlist=${playlist_id}`;
        const iv_url = `https://${iv_hosts[0]}/playlist?list=${playlist_id}`;

        playlist_links_block.hidden = false;

        yt_playlist_link.innerHTML = `<a href="${yt_url}" target="_blank">${yt_url}</a>`;
        ytm_playlist_link.innerHTML = `<a href="${ytm_url}" target="_blank">${ytm_url}</a>`;
        ppd_playlist_link.innerHTML = `<a href="${ppd_url}" target="_blank">${ppd_url}</a>`;
        yy_playlist_link.innerHTML = `<a href="${yy_url}" target="_blank">${yy_url}</a>`;
        iv_playlist_link.innerHTML = `<a href="${iv_url}" target="_blank">${iv_url}</a>`;
      }
    }
  }
}

function add_unique_host(host_list, raw_input) {
  if (!raw_input) return;
  const clean_host = raw_input.trim();
  if (!clean_host) return;

  host_list.unshift(clean_host);
  host_list.splice(0, host_list.length, ...unique_array(host_list));
}

function add_custom_hosts() {
  const custom_ppd_host = prompt('Enter new Piped host');
  const custom_yy_host = prompt('Enter new ytify host');
  const custom_iv_host = prompt('Enter new Invidious host');

  add_unique_host(ppd_hosts, custom_ppd_host);
  add_unique_host(yy_hosts, custom_yy_host);
  add_unique_host(iv_hosts, custom_iv_host);
}

function play_video() {
  if (video_id) {
    const video_width = !is_mobile() ? 640 : document.body.offsetWidth;
    const video_height = !is_mobile() ? 360 : Math.floor(video_width / 1.77);

    yt_iframe.width = video_width;
    yt_iframe.height = video_height;
    yt_iframe.src = `https://www.youtube.com/embed/${video_id}`;
    yt_iframe.frameBorder = 0;
    yt_iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
    yt_iframe.allowFullscreen = true;

    yt_video.append(yt_iframe);
  }
}

async function play_audio() {
  if (video_id) {
    const data = await parse_data(`https://${iv_hosts[0]}/api/v1/videos/${video_id}`, 'json');

    if (data && data.adaptiveFormats) {
      const audio = data.adaptiveFormats.filter(f => f.type.startsWith('audio') && f.encoding === 'opus' && f.audioQuality === 'AUDIO_QUALITY_MEDIUM')[0];

      if (audio) {
        const audio_src = new URL(audio.url);
        audio_src.host = iv_hosts[0];

        audio_player.src = audio_src.href;
        audio_player.controls = true;
        audio_player.preload = 'metadata';
        audio_player.muted = false;
        audio_player.volume = 1;

        iv_audio.append(audio_player);

        const author = data.author.endsWith('- Topic') ? data.author.slice(0, -8) : data.author;
        const title = data.title;
        const bitrate = (audio.bitrate / 1000).toFixed(1);

        audio_info.hidden = false;
        audio_info.innerHTML = `${author} - <b>${title}</b> [${bitrate} kbps]`;

        audio_options.hidden = false;

        copy_audio_name_button.onclick = () => {
          copy_text(`${author} - ${title}`);
        };

        if ('mediaSession' in navigator) {
          const artwork_list = [];
          const artwork_sizes = [96, 128, 192, 256, 384, 512];

          for (const size of artwork_sizes) {
            artwork_list.push({
              src: `https://wsrv.nl/?url=https://i.ytimg.com/vi_webp/${video_id}/maxresdefault.webp&w=${size}&h=${size}&fit=cover`,
              sizes: `${size}x${size}`
            });
          }

          navigator.mediaSession.metadata = new MediaMetadata({
            artist: author,
            title: title,
            //album: 'Album',
            artwork: artwork_list
          });
        }
      }
      else {
        alert('Audio not found');
      }
    }
    else {
      alert('This video is not available');
    }
  }
}

function toggle_audio_repeat() {
  audio_player.loop = audio_repeat_option.checked;
}

function seek_audio(seconds) {
  audio_player.currentTime += seconds;
}

function show_help() {
  const message = [
    'Supported services:',
    '- YouTube',
    '- YouTube Music',
    '- Piped',
    '- ytify',
    '- Invidious'
  ];

  alert(message.join('\n'));
}

function clear_output() {
  yt_video_link.innerHTML = '';
  ytm_video_link.innerHTML = '';
  ppd_video_link.innerHTML = '';
  yy_video_link.innerHTML = '';
  iv_video_link.innerHTML = '';

  yt_playlist_link.innerHTML = '';
  ytm_playlist_link.innerHTML = '';
  ppd_playlist_link.innerHTML = '';
  yy_playlist_link.innerHTML = '';
  iv_playlist_link.innerHTML = '';

  video_links_block.hidden = true;
  playlist_links_block.hidden = true;
}

function remove_video() {
  yt_iframe.src = '';
  yt_iframe.remove();
}

function remove_audio() {
  audio_player.pause();
  audio_player.src = '';
  audio_player.remove();
  audio_info.innerHTML = '';
  audio_info.hidden = true;
  audio_options.hidden = true;
}

function clear_input() {
  original_link.value = '';
  clear_output();
  remove_video();
  remove_audio();
  video_id = '';
  playlist_id = '';
}
