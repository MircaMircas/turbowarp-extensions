(function(Scratch) {
  'use strict';

  if (!Scratch.extensions.unsandboxed) {
    throw new Error('This extension must run unsandboxed');
  }

  async function fetchUserData(username) {
    try {
      const api = ['https:/', 'trampoline.turbowarp.org', 'api', 'users', encodeURIComponent(username)].join('/');
      const res = await Scratch.fetch(api);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  class ScratchUserInfo {
    getInfo() {
      return {
        id: 'scratchuserinfo',
        name: 'Scratch User Info',
        blocks: [
          {
            opcode: 'getAvatar',
            blockType: Scratch.BlockType.REPORTER,
            text: 'avatar url of user [USER] with size [W]x[H]',
            arguments: {
              USER: { type: Scratch.ArgumentType.STRING, defaultValue: 'griffpatch' },
              W: { type: Scratch.ArgumentType.NUMBER, defaultValue: 90 },
              H: { type: Scratch.ArgumentType.NUMBER, defaultValue: 90 }
            }
          },
          {
            opcode: 'getJoinDate',
            blockType: Scratch.BlockType.REPORTER,
            text: 'join date of user [USER] [FORMAT]',
            arguments: {
              USER: { type: Scratch.ArgumentType.STRING, defaultValue: 'griffpatch' },
              FORMAT: { type: Scratch.ArgumentType.STRING, menu: 'dateFormats', defaultValue: 'DD-MM-YYYY' }
            }
          },
          {
            opcode: 'getUserId',
            blockType: Scratch.BlockType.REPORTER,
            text: 'user ID of [USER]',
            arguments: {
              USER: { type: Scratch.ArgumentType.STRING, defaultValue: 'griffpatch' }
            }
          }
        ],
        menus: {
          dateFormats: {
            acceptReporters: true,
            items: ['DD-MM-YYYY', 'MM-DD-YYYY', 'YYYY-MM-DD']
          }
        }
      };
    }

    async getAvatar(args) {
      const data = await fetchUserData(args.USER);
      if (!data || !data.id) return '';
      const size = `${Math.max(1, Math.floor(args.W))}x${Math.max(1, Math.floor(args.H))}`;
      return ['https:/', 'uploads.scratch.mit.edu', 'get_image', 'user', `${data.id}_${size}.png`].join('/');
    }

    async getJoinDate(args) {
      const data = await fetchUserData(args.USER);
      if (!data || !data.history || !data.history.joined) return '';
      const isoDate = data.history.joined.split('T')[0];
      const [yyyy, mm, dd] = isoDate.split('-');
      if (args.FORMAT === 'MM-DD-YYYY') return `${mm}-${dd}-${yyyy}`;
      if (args.FORMAT === 'YYYY-MM-DD') return `${yyyy}-${mm}-${dd}`;
      return `${dd}-${mm}-${yyyy}`;
    }

    async getUserId(args) {
      const data = await fetchUserData(args.USER);
      if (!data || !data.id) return '';
      return data.id;
    }
  }

  Scratch.extensions.register(new ScratchUserInfo());
})(Scratch);
