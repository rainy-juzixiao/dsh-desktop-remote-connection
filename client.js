/**
 * Desktop Remote Connection — Client half.
 *
 * DSH Desktop intentionally skips the built-in Remote Connection settings UI,
 * so this panel uses the still-mounted built-in Remote methods directly:
 * remoteConnection (status/create/cancel/loginUrl/pairingRequests/decidePairing)
 * and deviceHub (list/requestLogout). No credentials are persisted or logged.
 */
window.__ModuleLoader__.load({
  id: '@local/desktop-remote-connection',
  factory(require) {
    //---------------------------------------------------------------------
    //
    // QR Code Generator for JavaScript
    //
    // Copyright (c) 2009 Kazuhiko Arase
    //
    // URL: http://www.d-project.com/
    //
    // Licensed under the MIT license:
    //  http://www.opensource.org/licenses/mit-license.php
    //
    // The word 'QR Code' is registered trademark of
    // DENSO WAVE INCORPORATED
    //  http://www.denso-wave.com/qrcode/faqpatent-e.html
    //
    //---------------------------------------------------------------------

    var qrcode = function() {

      //---------------------------------------------------------------------
      // qrcode
      //---------------------------------------------------------------------

      /**
       * qrcode
       * @param typeNumber 1 to 40
       * @param errorCorrectionLevel 'L','M','Q','H'
       */
      var qrcode = function(typeNumber, errorCorrectionLevel) {

        var PAD0 = 0xEC;
        var PAD1 = 0x11;

        var _typeNumber = typeNumber;
        var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
        var _modules = null;
        var _moduleCount = 0;
        var _dataCache = null;
        var _dataList = [];

        var _this = {};

        var makeImpl = function(test, maskPattern) {

          _moduleCount = _typeNumber * 4 + 17;
          _modules = function(moduleCount) {
            var modules = new Array(moduleCount);
            for (var row = 0; row < moduleCount; row += 1) {
              modules[row] = new Array(moduleCount);
              for (var col = 0; col < moduleCount; col += 1) {
                modules[row][col] = null;
              }
            }
            return modules;
          }(_moduleCount);

          setupPositionProbePattern(0, 0);
          setupPositionProbePattern(_moduleCount - 7, 0);
          setupPositionProbePattern(0, _moduleCount - 7);
          setupPositionAdjustPattern();
          setupTimingPattern();
          setupTypeInfo(test, maskPattern);

          if (_typeNumber >= 7) {
            setupTypeNumber(test);
          }

          if (_dataCache == null) {
            _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
          }

          mapData(_dataCache, maskPattern);
        };

        var setupPositionProbePattern = function(row, col) {

          for (var r = -1; r <= 7; r += 1) {

            if (row + r <= -1 || _moduleCount <= row + r) continue;

            for (var c = -1; c <= 7; c += 1) {

              if (col + c <= -1 || _moduleCount <= col + c) continue;

              if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
                  || (0 <= c && c <= 6 && (r == 0 || r == 6) )
                  || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        };

        var getBestMaskPattern = function() {

          var minLostPoint = 0;
          var pattern = 0;

          for (var i = 0; i < 8; i += 1) {

            makeImpl(true, i);

            var lostPoint = QRUtil.getLostPoint(_this);

            if (i == 0 || minLostPoint > lostPoint) {
              minLostPoint = lostPoint;
              pattern = i;
            }
          }

          return pattern;
        };

        var setupTimingPattern = function() {

          for (var r = 8; r < _moduleCount - 8; r += 1) {
            if (_modules[r][6] != null) {
              continue;
            }
            _modules[r][6] = (r % 2 == 0);
          }

          for (var c = 8; c < _moduleCount - 8; c += 1) {
            if (_modules[6][c] != null) {
              continue;
            }
            _modules[6][c] = (c % 2 == 0);
          }
        };

        var setupPositionAdjustPattern = function() {

          var pos = QRUtil.getPatternPosition(_typeNumber);

          for (var i = 0; i < pos.length; i += 1) {

            for (var j = 0; j < pos.length; j += 1) {

              var row = pos[i];
              var col = pos[j];

              if (_modules[row][col] != null) {
                continue;
              }

              for (var r = -2; r <= 2; r += 1) {

                for (var c = -2; c <= 2; c += 1) {

                  if (r == -2 || r == 2 || c == -2 || c == 2
                      || (r == 0 && c == 0) ) {
                    _modules[row + r][col + c] = true;
                  } else {
                    _modules[row + r][col + c] = false;
                  }
                }
              }
            }
          }
        };

        var setupTypeNumber = function(test) {

          var bits = QRUtil.getBCHTypeNumber(_typeNumber);

          for (var i = 0; i < 18; i += 1) {
            var mod = (!test && ( (bits >> i) & 1) == 1);
            _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
          }

          for (var i = 0; i < 18; i += 1) {
            var mod = (!test && ( (bits >> i) & 1) == 1);
            _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
          }
        };

        var setupTypeInfo = function(test, maskPattern) {

          var data = (_errorCorrectionLevel << 3) | maskPattern;
          var bits = QRUtil.getBCHTypeInfo(data);

          // vertical
          for (var i = 0; i < 15; i += 1) {

            var mod = (!test && ( (bits >> i) & 1) == 1);

            if (i < 6) {
              _modules[i][8] = mod;
            } else if (i < 8) {
              _modules[i + 1][8] = mod;
            } else {
              _modules[_moduleCount - 15 + i][8] = mod;
            }
          }

          // horizontal
          for (var i = 0; i < 15; i += 1) {

            var mod = (!test && ( (bits >> i) & 1) == 1);

            if (i < 8) {
              _modules[8][_moduleCount - i - 1] = mod;
            } else if (i < 9) {
              _modules[8][15 - i - 1 + 1] = mod;
            } else {
              _modules[8][15 - i - 1] = mod;
            }
          }

          // fixed module
          _modules[_moduleCount - 8][8] = (!test);
        };

        var mapData = function(data, maskPattern) {

          var inc = -1;
          var row = _moduleCount - 1;
          var bitIndex = 7;
          var byteIndex = 0;
          var maskFunc = QRUtil.getMaskFunction(maskPattern);

          for (var col = _moduleCount - 1; col > 0; col -= 2) {

            if (col == 6) col -= 1;

            while (true) {

              for (var c = 0; c < 2; c += 1) {

                if (_modules[row][col - c] == null) {

                  var dark = false;

                  if (byteIndex < data.length) {
                    dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
                  }

                  var mask = maskFunc(row, col - c);

                  if (mask) {
                    dark = !dark;
                  }

                  _modules[row][col - c] = dark;
                  bitIndex -= 1;

                  if (bitIndex == -1) {
                    byteIndex += 1;
                    bitIndex = 7;
                  }
                }
              }

              row += inc;

              if (row < 0 || _moduleCount <= row) {
                row -= inc;
                inc = -inc;
                break;
              }
            }
          }
        };

        var createBytes = function(buffer, rsBlocks) {

          var offset = 0;

          var maxDcCount = 0;
          var maxEcCount = 0;

          var dcdata = new Array(rsBlocks.length);
          var ecdata = new Array(rsBlocks.length);

          for (var r = 0; r < rsBlocks.length; r += 1) {

            var dcCount = rsBlocks[r].dataCount;
            var ecCount = rsBlocks[r].totalCount - dcCount;

            maxDcCount = Math.max(maxDcCount, dcCount);
            maxEcCount = Math.max(maxEcCount, ecCount);

            dcdata[r] = new Array(dcCount);

            for (var i = 0; i < dcdata[r].length; i += 1) {
              dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
            }
            offset += dcCount;

            var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
            var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

            var modPoly = rawPoly.mod(rsPoly);
            ecdata[r] = new Array(rsPoly.getLength() - 1);
            for (var i = 0; i < ecdata[r].length; i += 1) {
              var modIndex = i + modPoly.getLength() - ecdata[r].length;
              ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
            }
          }

          var totalCodeCount = 0;
          for (var i = 0; i < rsBlocks.length; i += 1) {
            totalCodeCount += rsBlocks[i].totalCount;
          }

          var data = new Array(totalCodeCount);
          var index = 0;

          for (var i = 0; i < maxDcCount; i += 1) {
            for (var r = 0; r < rsBlocks.length; r += 1) {
              if (i < dcdata[r].length) {
                data[index] = dcdata[r][i];
                index += 1;
              }
            }
          }

          for (var i = 0; i < maxEcCount; i += 1) {
            for (var r = 0; r < rsBlocks.length; r += 1) {
              if (i < ecdata[r].length) {
                data[index] = ecdata[r][i];
                index += 1;
              }
            }
          }

          return data;
        };

        var createData = function(typeNumber, errorCorrectionLevel, dataList) {

          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

          var buffer = qrBitBuffer();

          for (var i = 0; i < dataList.length; i += 1) {
            var data = dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          // calc num max data.
          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i += 1) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() > totalDataCount * 8) {
            throw 'code length overflow. ('
              + buffer.getLengthInBits()
              + '>'
              + totalDataCount * 8
              + ')';
          }

          // end code
          if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
            buffer.put(0, 4);
          }

          // padding
          while (buffer.getLengthInBits() % 8 != 0) {
            buffer.putBit(false);
          }

          // padding
          while (true) {

            if (buffer.getLengthInBits() >= totalDataCount * 8) {
              break;
            }
            buffer.put(PAD0, 8);

            if (buffer.getLengthInBits() >= totalDataCount * 8) {
              break;
            }
            buffer.put(PAD1, 8);
          }

          return createBytes(buffer, rsBlocks);
        };

        _this.addData = function(data, mode) {

          mode = mode || 'Byte';

          var newData = null;

          switch(mode) {
          case 'Numeric' :
            newData = qrNumber(data);
            break;
          case 'Alphanumeric' :
            newData = qrAlphaNum(data);
            break;
          case 'Byte' :
            newData = qr8BitByte(data);
            break;
          case 'Kanji' :
            newData = qrKanji(data);
            break;
          default :
            throw 'mode:' + mode;
          }

          _dataList.push(newData);
          _dataCache = null;
        };

        _this.isDark = function(row, col) {
          if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
            throw row + ',' + col;
          }
          return _modules[row][col];
        };

        _this.getModuleCount = function() {
          return _moduleCount;
        };

        _this.make = function() {
          if (_typeNumber < 1) {
            var typeNumber = 1;

            for (; typeNumber < 40; typeNumber++) {
              var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
              var buffer = qrBitBuffer();

              for (var i = 0; i < _dataList.length; i++) {
                var data = _dataList[i];
                buffer.put(data.getMode(), 4);
                buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
                data.write(buffer);
              }

              var totalDataCount = 0;
              for (var i = 0; i < rsBlocks.length; i++) {
                totalDataCount += rsBlocks[i].dataCount;
              }

              if (buffer.getLengthInBits() <= totalDataCount * 8) {
                break;
              }
            }

            _typeNumber = typeNumber;
          }

          makeImpl(false, getBestMaskPattern() );
        };

        _this.createTableTag = function(cellSize, margin) {

          cellSize = cellSize || 2;
          margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

          var qrHtml = '';

          qrHtml += '<table style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
          qrHtml += '">';
          qrHtml += '<tbody>';

          for (var r = 0; r < _this.getModuleCount(); r += 1) {

            qrHtml += '<tr>';

            for (var c = 0; c < _this.getModuleCount(); c += 1) {
              qrHtml += '<td style="';
              qrHtml += ' border-width: 0px; border-style: none;';
              qrHtml += ' border-collapse: collapse;';
              qrHtml += ' padding: 0px; margin: 0px;';
              qrHtml += ' width: ' + cellSize + 'px;';
              qrHtml += ' height: ' + cellSize + 'px;';
              qrHtml += ' background-color: ';
              qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
              qrHtml += ';';
              qrHtml += '"/>';
            }

            qrHtml += '</tr>';
          }

          qrHtml += '</tbody>';
          qrHtml += '</table>';

          return qrHtml;
        };

        _this.createSvgTag = function(cellSize, margin, alt, title) {

          var opts = {};
          if (typeof arguments[0] == 'object') {
            // Called by options.
            opts = arguments[0];
            // overwrite cellSize and margin.
            cellSize = opts.cellSize;
            margin = opts.margin;
            alt = opts.alt;
            title = opts.title;
          }

          cellSize = cellSize || 2;
          margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

          // Compose alt property surrogate
          alt = (typeof alt === 'string') ? {text: alt} : alt || {};
          alt.text = alt.text || null;
          alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

          // Compose title property surrogate
          title = (typeof title === 'string') ? {text: title} : title || {};
          title.text = title.text || null;
          title.id = (title.text) ? title.id || 'qrcode-title' : null;

          var size = _this.getModuleCount() * cellSize + margin * 2;
          var c, mc, r, mr, qrSvg='', rect;

          rect = 'l' + cellSize + ',0 0,' + cellSize +
            ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

          qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
          qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
          qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
          qrSvg += ' preserveAspectRatio="xMinYMin meet"';
          qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
              escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
          qrSvg += '>';
          qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
              escapeXml(title.text) + '</title>' : '';
          qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
              escapeXml(alt.text) + '</description>' : '';
          qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
          qrSvg += '<path d="';

          for (r = 0; r < _this.getModuleCount(); r += 1) {
            mr = r * cellSize + margin;
            for (c = 0; c < _this.getModuleCount(); c += 1) {
              if (_this.isDark(r, c) ) {
                mc = c*cellSize+margin;
                qrSvg += 'M' + mc + ',' + mr + rect;
              }
            }
          }

          qrSvg += '" stroke="transparent" fill="black"/>';
          qrSvg += '</svg>';

          return qrSvg;
        };

        _this.createDataURL = function(cellSize, margin) {

          cellSize = cellSize || 2;
          margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

          var size = _this.getModuleCount() * cellSize + margin * 2;
          var min = margin;
          var max = size - margin;

          return createDataURL(size, size, function(x, y) {
            if (min <= x && x < max && min <= y && y < max) {
              var c = Math.floor( (x - min) / cellSize);
              var r = Math.floor( (y - min) / cellSize);
              return _this.isDark(r, c)? 0 : 1;
            } else {
              return 1;
            }
          } );
        };

        _this.createImgTag = function(cellSize, margin, alt) {

          cellSize = cellSize || 2;
          margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

          var size = _this.getModuleCount() * cellSize + margin * 2;

          var img = '';
          img += '<img';
          img += '\u0020src="';
          img += _this.createDataURL(cellSize, margin);
          img += '"';
          img += '\u0020width="';
          img += size;
          img += '"';
          img += '\u0020height="';
          img += size;
          img += '"';
          if (alt) {
            img += '\u0020alt="';
            img += escapeXml(alt);
            img += '"';
          }
          img += '/>';

          return img;
        };

        var escapeXml = function(s) {
          var escaped = '';
          for (var i = 0; i < s.length; i += 1) {
            var c = s.charAt(i);
            switch(c) {
            case '<': escaped += '&lt;'; break;
            case '>': escaped += '&gt;'; break;
            case '&': escaped += '&amp;'; break;
            case '"': escaped += '&quot;'; break;
            default : escaped += c; break;
            }
          }
          return escaped;
        };

        var _createHalfASCII = function(margin) {
          var cellSize = 1;
          margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

          var size = _this.getModuleCount() * cellSize + margin * 2;
          var min = margin;
          var max = size - margin;

          var y, x, r1, r2, p;

          var blocks = {
            '██': '█',
            '█ ': '▀',
            ' █': '▄',
            '  ': ' '
          };

          var blocksLastLineNoMargin = {
            '██': '▀',
            '█ ': '▀',
            ' █': ' ',
            '  ': ' '
          };

          var ascii = '';
          for (y = 0; y < size; y += 2) {
            r1 = Math.floor((y - min) / cellSize);
            r2 = Math.floor((y + 1 - min) / cellSize);
            for (x = 0; x < size; x += 1) {
              p = '█';

              if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
                p = ' ';
              }

              if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
                p += ' ';
              }
              else {
                p += '█';
              }

              // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
              ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
            }

            ascii += '\n';
          }

          if (size % 2 && margin > 0) {
            return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
          }

          return ascii.substring(0, ascii.length-1);
        };

        _this.createASCII = function(cellSize, margin) {
          cellSize = cellSize || 1;

          if (cellSize < 2) {
            return _createHalfASCII(margin);
          }

          cellSize -= 1;
          margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

          var size = _this.getModuleCount() * cellSize + margin * 2;
          var min = margin;
          var max = size - margin;

          var y, x, r, p;

          var white = Array(cellSize+1).join('██');
          var black = Array(cellSize+1).join('  ');

          var ascii = '';
          var line = '';
          for (y = 0; y < size; y += 1) {
            r = Math.floor( (y - min) / cellSize);
            line = '';
            for (x = 0; x < size; x += 1) {
              p = 1;

              if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
                p = 0;
              }

              // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
              line += p ? white : black;
            }

            for (r = 0; r < cellSize; r += 1) {
              ascii += line + '\n';
            }
          }

          return ascii.substring(0, ascii.length-1);
        };

        _this.renderTo2dContext = function(context, cellSize) {
          cellSize = cellSize || 2;
          var length = _this.getModuleCount();
          for (var row = 0; row < length; row++) {
            for (var col = 0; col < length; col++) {
              context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
              context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
            }
          }
        }

        return _this;
      };

      //---------------------------------------------------------------------
      // qrcode.stringToBytes
      //---------------------------------------------------------------------

      qrcode.stringToBytesFuncs = {
        'default' : function(s) {
          var bytes = [];
          for (var i = 0; i < s.length; i += 1) {
            var c = s.charCodeAt(i);
            bytes.push(c & 0xff);
          }
          return bytes;
        }
      };

      qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

      //---------------------------------------------------------------------
      // qrcode.createStringToBytes
      //---------------------------------------------------------------------

      /**
       * @param unicodeData base64 string of byte array.
       * [16bit Unicode],[16bit Bytes], ...
       * @param numChars
       */
      qrcode.createStringToBytes = function(unicodeData, numChars) {

        // create conversion map.

        var unicodeMap = function() {

          var bin = base64DecodeInputStream(unicodeData);
          var read = function() {
            var b = bin.read();
            if (b == -1) throw 'eof';
            return b;
          };

          var count = 0;
          var unicodeMap = {};
          while (true) {
            var b0 = bin.read();
            if (b0 == -1) break;
            var b1 = read();
            var b2 = read();
            var b3 = read();
            var k = String.fromCharCode( (b0 << 8) | b1);
            var v = (b2 << 8) | b3;
            unicodeMap[k] = v;
            count += 1;
          }
          if (count != numChars) {
            throw count + ' != ' + numChars;
          }

          return unicodeMap;
        }();

        var unknownChar = '?'.charCodeAt(0);

        return function(s) {
          var bytes = [];
          for (var i = 0; i < s.length; i += 1) {
            var c = s.charCodeAt(i);
            if (c < 128) {
              bytes.push(c);
            } else {
              var b = unicodeMap[s.charAt(i)];
              if (typeof b == 'number') {
                if ( (b & 0xff) == b) {
                  // 1byte
                  bytes.push(b);
                } else {
                  // 2bytes
                  bytes.push(b >>> 8);
                  bytes.push(b & 0xff);
                }
              } else {
                bytes.push(unknownChar);
              }
            }
          }
          return bytes;
        };
      };

      //---------------------------------------------------------------------
      // QRMode
      //---------------------------------------------------------------------

      var QRMode = {
        MODE_NUMBER :    1 << 0,
        MODE_ALPHA_NUM : 1 << 1,
        MODE_8BIT_BYTE : 1 << 2,
        MODE_KANJI :     1 << 3
      };

      //---------------------------------------------------------------------
      // QRErrorCorrectionLevel
      //---------------------------------------------------------------------

      var QRErrorCorrectionLevel = {
        L : 1,
        M : 0,
        Q : 3,
        H : 2
      };

      //---------------------------------------------------------------------
      // QRMaskPattern
      //---------------------------------------------------------------------

      var QRMaskPattern = {
        PATTERN000 : 0,
        PATTERN001 : 1,
        PATTERN010 : 2,
        PATTERN011 : 3,
        PATTERN100 : 4,
        PATTERN101 : 5,
        PATTERN110 : 6,
        PATTERN111 : 7
      };

      //---------------------------------------------------------------------
      // QRUtil
      //---------------------------------------------------------------------

      var QRUtil = function() {

        var PATTERN_POSITION_TABLE = [
          [],
          [6, 18],
          [6, 22],
          [6, 26],
          [6, 30],
          [6, 34],
          [6, 22, 38],
          [6, 24, 42],
          [6, 26, 46],
          [6, 28, 50],
          [6, 30, 54],
          [6, 32, 58],
          [6, 34, 62],
          [6, 26, 46, 66],
          [6, 26, 48, 70],
          [6, 26, 50, 74],
          [6, 30, 54, 78],
          [6, 30, 56, 82],
          [6, 30, 58, 86],
          [6, 34, 62, 90],
          [6, 28, 50, 72, 94],
          [6, 26, 50, 74, 98],
          [6, 30, 54, 78, 102],
          [6, 28, 54, 80, 106],
          [6, 32, 58, 84, 110],
          [6, 30, 58, 86, 114],
          [6, 34, 62, 90, 118],
          [6, 26, 50, 74, 98, 122],
          [6, 30, 54, 78, 102, 126],
          [6, 26, 52, 78, 104, 130],
          [6, 30, 56, 82, 108, 134],
          [6, 34, 60, 86, 112, 138],
          [6, 30, 58, 86, 114, 142],
          [6, 34, 62, 90, 118, 146],
          [6, 30, 54, 78, 102, 126, 150],
          [6, 24, 50, 76, 102, 128, 154],
          [6, 28, 54, 80, 106, 132, 158],
          [6, 32, 58, 84, 110, 136, 162],
          [6, 26, 54, 82, 110, 138, 166],
          [6, 30, 58, 86, 114, 142, 170]
        ];
        var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
        var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
        var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

        var _this = {};

        var getBCHDigit = function(data) {
          var digit = 0;
          while (data != 0) {
            digit += 1;
            data >>>= 1;
          }
          return digit;
        };

        _this.getBCHTypeInfo = function(data) {
          var d = data << 10;
          while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
            d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
          }
          return ( (data << 10) | d) ^ G15_MASK;
        };

        _this.getBCHTypeNumber = function(data) {
          var d = data << 12;
          while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
            d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
          }
          return (data << 12) | d;
        };

        _this.getPatternPosition = function(typeNumber) {
          return PATTERN_POSITION_TABLE[typeNumber - 1];
        };

        _this.getMaskFunction = function(maskPattern) {

          switch (maskPattern) {

          case QRMaskPattern.PATTERN000 :
            return function(i, j) { return (i + j) % 2 == 0; };
          case QRMaskPattern.PATTERN001 :
            return function(i, j) { return i % 2 == 0; };
          case QRMaskPattern.PATTERN010 :
            return function(i, j) { return j % 3 == 0; };
          case QRMaskPattern.PATTERN011 :
            return function(i, j) { return (i + j) % 3 == 0; };
          case QRMaskPattern.PATTERN100 :
            return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
          case QRMaskPattern.PATTERN101 :
            return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
          case QRMaskPattern.PATTERN110 :
            return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
          case QRMaskPattern.PATTERN111 :
            return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

          default :
            throw 'bad maskPattern:' + maskPattern;
          }
        };

        _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
          var a = qrPolynomial([1], 0);
          for (var i = 0; i < errorCorrectLength; i += 1) {
            a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
          }
          return a;
        };

        _this.getLengthInBits = function(mode, type) {

          if (1 <= type && type < 10) {

            // 1 - 9

            switch(mode) {
            case QRMode.MODE_NUMBER    : return 10;
            case QRMode.MODE_ALPHA_NUM : return 9;
            case QRMode.MODE_8BIT_BYTE : return 8;
            case QRMode.MODE_KANJI     : return 8;
            default :
              throw 'mode:' + mode;
            }

          } else if (type < 27) {

            // 10 - 26

            switch(mode) {
            case QRMode.MODE_NUMBER    : return 12;
            case QRMode.MODE_ALPHA_NUM : return 11;
            case QRMode.MODE_8BIT_BYTE : return 16;
            case QRMode.MODE_KANJI     : return 10;
            default :
              throw 'mode:' + mode;
            }

          } else if (type < 41) {

            // 27 - 40

            switch(mode) {
            case QRMode.MODE_NUMBER    : return 14;
            case QRMode.MODE_ALPHA_NUM : return 13;
            case QRMode.MODE_8BIT_BYTE : return 16;
            case QRMode.MODE_KANJI     : return 12;
            default :
              throw 'mode:' + mode;
            }

          } else {
            throw 'type:' + type;
          }
        };

        _this.getLostPoint = function(qrcode) {

          var moduleCount = qrcode.getModuleCount();

          var lostPoint = 0;

          // LEVEL1

          for (var row = 0; row < moduleCount; row += 1) {
            for (var col = 0; col < moduleCount; col += 1) {

              var sameCount = 0;
              var dark = qrcode.isDark(row, col);

              for (var r = -1; r <= 1; r += 1) {

                if (row + r < 0 || moduleCount <= row + r) {
                  continue;
                }

                for (var c = -1; c <= 1; c += 1) {

                  if (col + c < 0 || moduleCount <= col + c) {
                    continue;
                  }

                  if (r == 0 && c == 0) {
                    continue;
                  }

                  if (dark == qrcode.isDark(row + r, col + c) ) {
                    sameCount += 1;
                  }
                }
              }

              if (sameCount > 5) {
                lostPoint += (3 + sameCount - 5);
              }
            }
          };

          // LEVEL2

          for (var row = 0; row < moduleCount - 1; row += 1) {
            for (var col = 0; col < moduleCount - 1; col += 1) {
              var count = 0;
              if (qrcode.isDark(row, col) ) count += 1;
              if (qrcode.isDark(row + 1, col) ) count += 1;
              if (qrcode.isDark(row, col + 1) ) count += 1;
              if (qrcode.isDark(row + 1, col + 1) ) count += 1;
              if (count == 0 || count == 4) {
                lostPoint += 3;
              }
            }
          }

          // LEVEL3

          for (var row = 0; row < moduleCount; row += 1) {
            for (var col = 0; col < moduleCount - 6; col += 1) {
              if (qrcode.isDark(row, col)
                  && !qrcode.isDark(row, col + 1)
                  &&  qrcode.isDark(row, col + 2)
                  &&  qrcode.isDark(row, col + 3)
                  &&  qrcode.isDark(row, col + 4)
                  && !qrcode.isDark(row, col + 5)
                  &&  qrcode.isDark(row, col + 6) ) {
                lostPoint += 40;
              }
            }
          }

          for (var col = 0; col < moduleCount; col += 1) {
            for (var row = 0; row < moduleCount - 6; row += 1) {
              if (qrcode.isDark(row, col)
                  && !qrcode.isDark(row + 1, col)
                  &&  qrcode.isDark(row + 2, col)
                  &&  qrcode.isDark(row + 3, col)
                  &&  qrcode.isDark(row + 4, col)
                  && !qrcode.isDark(row + 5, col)
                  &&  qrcode.isDark(row + 6, col) ) {
                lostPoint += 40;
              }
            }
          }

          // LEVEL4

          var darkCount = 0;

          for (var col = 0; col < moduleCount; col += 1) {
            for (var row = 0; row < moduleCount; row += 1) {
              if (qrcode.isDark(row, col) ) {
                darkCount += 1;
              }
            }
          }

          var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
          lostPoint += ratio * 10;

          return lostPoint;
        };

        return _this;
      }();

      //---------------------------------------------------------------------
      // QRMath
      //---------------------------------------------------------------------

      var QRMath = function() {

        var EXP_TABLE = new Array(256);
        var LOG_TABLE = new Array(256);

        // initialize tables
        for (var i = 0; i < 8; i += 1) {
          EXP_TABLE[i] = 1 << i;
        }
        for (var i = 8; i < 256; i += 1) {
          EXP_TABLE[i] = EXP_TABLE[i - 4]
            ^ EXP_TABLE[i - 5]
            ^ EXP_TABLE[i - 6]
            ^ EXP_TABLE[i - 8];
        }
        for (var i = 0; i < 255; i += 1) {
          LOG_TABLE[EXP_TABLE[i] ] = i;
        }

        var _this = {};

        _this.glog = function(n) {

          if (n < 1) {
            throw 'glog(' + n + ')';
          }

          return LOG_TABLE[n];
        };

        _this.gexp = function(n) {

          while (n < 0) {
            n += 255;
          }

          while (n >= 256) {
            n -= 255;
          }

          return EXP_TABLE[n];
        };

        return _this;
      }();

      //---------------------------------------------------------------------
      // qrPolynomial
      //---------------------------------------------------------------------

      function qrPolynomial(num, shift) {

        if (typeof num.length == 'undefined') {
          throw num.length + '/' + shift;
        }

        var _num = function() {
          var offset = 0;
          while (offset < num.length && num[offset] == 0) {
            offset += 1;
          }
          var _num = new Array(num.length - offset + shift);
          for (var i = 0; i < num.length - offset; i += 1) {
            _num[i] = num[i + offset];
          }
          return _num;
        }();

        var _this = {};

        _this.getAt = function(index) {
          return _num[index];
        };

        _this.getLength = function() {
          return _num.length;
        };

        _this.multiply = function(e) {

          var num = new Array(_this.getLength() + e.getLength() - 1);

          for (var i = 0; i < _this.getLength(); i += 1) {
            for (var j = 0; j < e.getLength(); j += 1) {
              num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
            }
          }

          return qrPolynomial(num, 0);
        };

        _this.mod = function(e) {

          if (_this.getLength() - e.getLength() < 0) {
            return _this;
          }

          var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

          var num = new Array(_this.getLength() );
          for (var i = 0; i < _this.getLength(); i += 1) {
            num[i] = _this.getAt(i);
          }

          for (var i = 0; i < e.getLength(); i += 1) {
            num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
          }

          // recursive call
          return qrPolynomial(num, 0).mod(e);
        };

        return _this;
      };

      //---------------------------------------------------------------------
      // QRRSBlock
      //---------------------------------------------------------------------

      var QRRSBlock = function() {

        var RS_BLOCK_TABLE = [

          // L
          // M
          // Q
          // H

          // 1
          [1, 26, 19],
          [1, 26, 16],
          [1, 26, 13],
          [1, 26, 9],

          // 2
          [1, 44, 34],
          [1, 44, 28],
          [1, 44, 22],
          [1, 44, 16],

          // 3
          [1, 70, 55],
          [1, 70, 44],
          [2, 35, 17],
          [2, 35, 13],

          // 4
          [1, 100, 80],
          [2, 50, 32],
          [2, 50, 24],
          [4, 25, 9],

          // 5
          [1, 134, 108],
          [2, 67, 43],
          [2, 33, 15, 2, 34, 16],
          [2, 33, 11, 2, 34, 12],

          // 6
          [2, 86, 68],
          [4, 43, 27],
          [4, 43, 19],
          [4, 43, 15],

          // 7
          [2, 98, 78],
          [4, 49, 31],
          [2, 32, 14, 4, 33, 15],
          [4, 39, 13, 1, 40, 14],

          // 8
          [2, 121, 97],
          [2, 60, 38, 2, 61, 39],
          [4, 40, 18, 2, 41, 19],
          [4, 40, 14, 2, 41, 15],

          // 9
          [2, 146, 116],
          [3, 58, 36, 2, 59, 37],
          [4, 36, 16, 4, 37, 17],
          [4, 36, 12, 4, 37, 13],

          // 10
          [2, 86, 68, 2, 87, 69],
          [4, 69, 43, 1, 70, 44],
          [6, 43, 19, 2, 44, 20],
          [6, 43, 15, 2, 44, 16],

          // 11
          [4, 101, 81],
          [1, 80, 50, 4, 81, 51],
          [4, 50, 22, 4, 51, 23],
          [3, 36, 12, 8, 37, 13],

          // 12
          [2, 116, 92, 2, 117, 93],
          [6, 58, 36, 2, 59, 37],
          [4, 46, 20, 6, 47, 21],
          [7, 42, 14, 4, 43, 15],

          // 13
          [4, 133, 107],
          [8, 59, 37, 1, 60, 38],
          [8, 44, 20, 4, 45, 21],
          [12, 33, 11, 4, 34, 12],

          // 14
          [3, 145, 115, 1, 146, 116],
          [4, 64, 40, 5, 65, 41],
          [11, 36, 16, 5, 37, 17],
          [11, 36, 12, 5, 37, 13],

          // 15
          [5, 109, 87, 1, 110, 88],
          [5, 65, 41, 5, 66, 42],
          [5, 54, 24, 7, 55, 25],
          [11, 36, 12, 7, 37, 13],

          // 16
          [5, 122, 98, 1, 123, 99],
          [7, 73, 45, 3, 74, 46],
          [15, 43, 19, 2, 44, 20],
          [3, 45, 15, 13, 46, 16],

          // 17
          [1, 135, 107, 5, 136, 108],
          [10, 74, 46, 1, 75, 47],
          [1, 50, 22, 15, 51, 23],
          [2, 42, 14, 17, 43, 15],

          // 18
          [5, 150, 120, 1, 151, 121],
          [9, 69, 43, 4, 70, 44],
          [17, 50, 22, 1, 51, 23],
          [2, 42, 14, 19, 43, 15],

          // 19
          [3, 141, 113, 4, 142, 114],
          [3, 70, 44, 11, 71, 45],
          [17, 47, 21, 4, 48, 22],
          [9, 39, 13, 16, 40, 14],

          // 20
          [3, 135, 107, 5, 136, 108],
          [3, 67, 41, 13, 68, 42],
          [15, 54, 24, 5, 55, 25],
          [15, 43, 15, 10, 44, 16],

          // 21
          [4, 144, 116, 4, 145, 117],
          [17, 68, 42],
          [17, 50, 22, 6, 51, 23],
          [19, 46, 16, 6, 47, 17],

          // 22
          [2, 139, 111, 7, 140, 112],
          [17, 74, 46],
          [7, 54, 24, 16, 55, 25],
          [34, 37, 13],

          // 23
          [4, 151, 121, 5, 152, 122],
          [4, 75, 47, 14, 76, 48],
          [11, 54, 24, 14, 55, 25],
          [16, 45, 15, 14, 46, 16],

          // 24
          [6, 147, 117, 4, 148, 118],
          [6, 73, 45, 14, 74, 46],
          [11, 54, 24, 16, 55, 25],
          [30, 46, 16, 2, 47, 17],

          // 25
          [8, 132, 106, 4, 133, 107],
          [8, 75, 47, 13, 76, 48],
          [7, 54, 24, 22, 55, 25],
          [22, 45, 15, 13, 46, 16],

          // 26
          [10, 142, 114, 2, 143, 115],
          [19, 74, 46, 4, 75, 47],
          [28, 50, 22, 6, 51, 23],
          [33, 46, 16, 4, 47, 17],

          // 27
          [8, 152, 122, 4, 153, 123],
          [22, 73, 45, 3, 74, 46],
          [8, 53, 23, 26, 54, 24],
          [12, 45, 15, 28, 46, 16],

          // 28
          [3, 147, 117, 10, 148, 118],
          [3, 73, 45, 23, 74, 46],
          [4, 54, 24, 31, 55, 25],
          [11, 45, 15, 31, 46, 16],

          // 29
          [7, 146, 116, 7, 147, 117],
          [21, 73, 45, 7, 74, 46],
          [1, 53, 23, 37, 54, 24],
          [19, 45, 15, 26, 46, 16],

          // 30
          [5, 145, 115, 10, 146, 116],
          [19, 75, 47, 10, 76, 48],
          [15, 54, 24, 25, 55, 25],
          [23, 45, 15, 25, 46, 16],

          // 31
          [13, 145, 115, 3, 146, 116],
          [2, 74, 46, 29, 75, 47],
          [42, 54, 24, 1, 55, 25],
          [23, 45, 15, 28, 46, 16],

          // 32
          [17, 145, 115],
          [10, 74, 46, 23, 75, 47],
          [10, 54, 24, 35, 55, 25],
          [19, 45, 15, 35, 46, 16],

          // 33
          [17, 145, 115, 1, 146, 116],
          [14, 74, 46, 21, 75, 47],
          [29, 54, 24, 19, 55, 25],
          [11, 45, 15, 46, 46, 16],

          // 34
          [13, 145, 115, 6, 146, 116],
          [14, 74, 46, 23, 75, 47],
          [44, 54, 24, 7, 55, 25],
          [59, 46, 16, 1, 47, 17],

          // 35
          [12, 151, 121, 7, 152, 122],
          [12, 75, 47, 26, 76, 48],
          [39, 54, 24, 14, 55, 25],
          [22, 45, 15, 41, 46, 16],

          // 36
          [6, 151, 121, 14, 152, 122],
          [6, 75, 47, 34, 76, 48],
          [46, 54, 24, 10, 55, 25],
          [2, 45, 15, 64, 46, 16],

          // 37
          [17, 152, 122, 4, 153, 123],
          [29, 74, 46, 14, 75, 47],
          [49, 54, 24, 10, 55, 25],
          [24, 45, 15, 46, 46, 16],

          // 38
          [4, 152, 122, 18, 153, 123],
          [13, 74, 46, 32, 75, 47],
          [48, 54, 24, 14, 55, 25],
          [42, 45, 15, 32, 46, 16],

          // 39
          [20, 147, 117, 4, 148, 118],
          [40, 75, 47, 7, 76, 48],
          [43, 54, 24, 22, 55, 25],
          [10, 45, 15, 67, 46, 16],

          // 40
          [19, 148, 118, 6, 149, 119],
          [18, 75, 47, 31, 76, 48],
          [34, 54, 24, 34, 55, 25],
          [20, 45, 15, 61, 46, 16]
        ];

        var qrRSBlock = function(totalCount, dataCount) {
          var _this = {};
          _this.totalCount = totalCount;
          _this.dataCount = dataCount;
          return _this;
        };

        var _this = {};

        var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

          switch(errorCorrectionLevel) {
          case QRErrorCorrectionLevel.L :
            return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
          case QRErrorCorrectionLevel.M :
            return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
          case QRErrorCorrectionLevel.Q :
            return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
          case QRErrorCorrectionLevel.H :
            return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
          default :
            return undefined;
          }
        };

        _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

          var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

          if (typeof rsBlock == 'undefined') {
            throw 'bad rs block @ typeNumber:' + typeNumber +
                '/errorCorrectionLevel:' + errorCorrectionLevel;
          }

          var length = rsBlock.length / 3;

          var list = [];

          for (var i = 0; i < length; i += 1) {

            var count = rsBlock[i * 3 + 0];
            var totalCount = rsBlock[i * 3 + 1];
            var dataCount = rsBlock[i * 3 + 2];

            for (var j = 0; j < count; j += 1) {
              list.push(qrRSBlock(totalCount, dataCount) );
            }
          }

          return list;
        };

        return _this;
      }();

      //---------------------------------------------------------------------
      // qrBitBuffer
      //---------------------------------------------------------------------

      var qrBitBuffer = function() {

        var _buffer = [];
        var _length = 0;

        var _this = {};

        _this.getBuffer = function() {
          return _buffer;
        };

        _this.getAt = function(index) {
          var bufIndex = Math.floor(index / 8);
          return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
        };

        _this.put = function(num, length) {
          for (var i = 0; i < length; i += 1) {
            _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
          }
        };

        _this.getLengthInBits = function() {
          return _length;
        };

        _this.putBit = function(bit) {

          var bufIndex = Math.floor(_length / 8);
          if (_buffer.length <= bufIndex) {
            _buffer.push(0);
          }

          if (bit) {
            _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
          }

          _length += 1;
        };

        return _this;
      };

      //---------------------------------------------------------------------
      // qrNumber
      //---------------------------------------------------------------------

      var qrNumber = function(data) {

        var _mode = QRMode.MODE_NUMBER;
        var _data = data;

        var _this = {};

        _this.getMode = function() {
          return _mode;
        };

        _this.getLength = function(buffer) {
          return _data.length;
        };

        _this.write = function(buffer) {

          var data = _data;

          var i = 0;

          while (i + 2 < data.length) {
            buffer.put(strToNum(data.substring(i, i + 3) ), 10);
            i += 3;
          }

          if (i < data.length) {
            if (data.length - i == 1) {
              buffer.put(strToNum(data.substring(i, i + 1) ), 4);
            } else if (data.length - i == 2) {
              buffer.put(strToNum(data.substring(i, i + 2) ), 7);
            }
          }
        };

        var strToNum = function(s) {
          var num = 0;
          for (var i = 0; i < s.length; i += 1) {
            num = num * 10 + chatToNum(s.charAt(i) );
          }
          return num;
        };

        var chatToNum = function(c) {
          if ('0' <= c && c <= '9') {
            return c.charCodeAt(0) - '0'.charCodeAt(0);
          }
          throw 'illegal char :' + c;
        };

        return _this;
      };

      //---------------------------------------------------------------------
      // qrAlphaNum
      //---------------------------------------------------------------------

      var qrAlphaNum = function(data) {

        var _mode = QRMode.MODE_ALPHA_NUM;
        var _data = data;

        var _this = {};

        _this.getMode = function() {
          return _mode;
        };

        _this.getLength = function(buffer) {
          return _data.length;
        };

        _this.write = function(buffer) {

          var s = _data;

          var i = 0;

          while (i + 1 < s.length) {
            buffer.put(
              getCode(s.charAt(i) ) * 45 +
              getCode(s.charAt(i + 1) ), 11);
            i += 2;
          }

          if (i < s.length) {
            buffer.put(getCode(s.charAt(i) ), 6);
          }
        };

        var getCode = function(c) {

          if ('0' <= c && c <= '9') {
            return c.charCodeAt(0) - '0'.charCodeAt(0);
          } else if ('A' <= c && c <= 'Z') {
            return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
          } else {
            switch (c) {
            case ' ' : return 36;
            case '$' : return 37;
            case '%' : return 38;
            case '*' : return 39;
            case '+' : return 40;
            case '-' : return 41;
            case '.' : return 42;
            case '/' : return 43;
            case ':' : return 44;
            default :
              throw 'illegal char :' + c;
            }
          }
        };

        return _this;
      };

      //---------------------------------------------------------------------
      // qr8BitByte
      //---------------------------------------------------------------------

      var qr8BitByte = function(data) {

        var _mode = QRMode.MODE_8BIT_BYTE;
        var _data = data;
        var _bytes = qrcode.stringToBytes(data);

        var _this = {};

        _this.getMode = function() {
          return _mode;
        };

        _this.getLength = function(buffer) {
          return _bytes.length;
        };

        _this.write = function(buffer) {
          for (var i = 0; i < _bytes.length; i += 1) {
            buffer.put(_bytes[i], 8);
          }
        };

        return _this;
      };

      //---------------------------------------------------------------------
      // qrKanji
      //---------------------------------------------------------------------

      var qrKanji = function(data) {

        var _mode = QRMode.MODE_KANJI;
        var _data = data;

        var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
        if (!stringToBytes) {
          throw 'sjis not supported.';
        }
        !function(c, code) {
          // self test for sjis support.
          var test = stringToBytes(c);
          if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
            throw 'sjis not supported.';
          }
        }('\u53cb', 0x9746);

        var _bytes = stringToBytes(data);

        var _this = {};

        _this.getMode = function() {
          return _mode;
        };

        _this.getLength = function(buffer) {
          return ~~(_bytes.length / 2);
        };

        _this.write = function(buffer) {

          var data = _bytes;

          var i = 0;

          while (i + 1 < data.length) {

            var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

            if (0x8140 <= c && c <= 0x9FFC) {
              c -= 0x8140;
            } else if (0xE040 <= c && c <= 0xEBBF) {
              c -= 0xC140;
            } else {
              throw 'illegal char at ' + (i + 1) + '/' + c;
            }

            c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

            buffer.put(c, 13);

            i += 2;
          }

          if (i < data.length) {
            throw 'illegal char at ' + (i + 1);
          }
        };

        return _this;
      };

      //=====================================================================
      // GIF Support etc.
      //

      //---------------------------------------------------------------------
      // byteArrayOutputStream
      //---------------------------------------------------------------------

      var byteArrayOutputStream = function() {

        var _bytes = [];

        var _this = {};

        _this.writeByte = function(b) {
          _bytes.push(b & 0xff);
        };

        _this.writeShort = function(i) {
          _this.writeByte(i);
          _this.writeByte(i >>> 8);
        };

        _this.writeBytes = function(b, off, len) {
          off = off || 0;
          len = len || b.length;
          for (var i = 0; i < len; i += 1) {
            _this.writeByte(b[i + off]);
          }
        };

        _this.writeString = function(s) {
          for (var i = 0; i < s.length; i += 1) {
            _this.writeByte(s.charCodeAt(i) );
          }
        };

        _this.toByteArray = function() {
          return _bytes;
        };

        _this.toString = function() {
          var s = '';
          s += '[';
          for (var i = 0; i < _bytes.length; i += 1) {
            if (i > 0) {
              s += ',';
            }
            s += _bytes[i];
          }
          s += ']';
          return s;
        };

        return _this;
      };

      //---------------------------------------------------------------------
      // base64EncodeOutputStream
      //---------------------------------------------------------------------

      var base64EncodeOutputStream = function() {

        var _buffer = 0;
        var _buflen = 0;
        var _length = 0;
        var _base64 = '';

        var _this = {};

        var writeEncoded = function(b) {
          _base64 += String.fromCharCode(encode(b & 0x3f) );
        };

        var encode = function(n) {
          if (n < 0) {
            // error.
          } else if (n < 26) {
            return 0x41 + n;
          } else if (n < 52) {
            return 0x61 + (n - 26);
          } else if (n < 62) {
            return 0x30 + (n - 52);
          } else if (n == 62) {
            return 0x2b;
          } else if (n == 63) {
            return 0x2f;
          }
          throw 'n:' + n;
        };

        _this.writeByte = function(n) {

          _buffer = (_buffer << 8) | (n & 0xff);
          _buflen += 8;
          _length += 1;

          while (_buflen >= 6) {
            writeEncoded(_buffer >>> (_buflen - 6) );
            _buflen -= 6;
          }
        };

        _this.flush = function() {

          if (_buflen > 0) {
            writeEncoded(_buffer << (6 - _buflen) );
            _buffer = 0;
            _buflen = 0;
          }

          if (_length % 3 != 0) {
            // padding
            var padlen = 3 - _length % 3;
            for (var i = 0; i < padlen; i += 1) {
              _base64 += '=';
            }
          }
        };

        _this.toString = function() {
          return _base64;
        };

        return _this;
      };

      //---------------------------------------------------------------------
      // base64DecodeInputStream
      //---------------------------------------------------------------------

      var base64DecodeInputStream = function(str) {

        var _str = str;
        var _pos = 0;
        var _buffer = 0;
        var _buflen = 0;

        var _this = {};

        _this.read = function() {

          while (_buflen < 8) {

            if (_pos >= _str.length) {
              if (_buflen == 0) {
                return -1;
              }
              throw 'unexpected end of file./' + _buflen;
            }

            var c = _str.charAt(_pos);
            _pos += 1;

            if (c == '=') {
              _buflen = 0;
              return -1;
            } else if (c.match(/^\s$/) ) {
              // ignore if whitespace.
              continue;
            }

            _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
            _buflen += 6;
          }

          var n = (_buffer >>> (_buflen - 8) ) & 0xff;
          _buflen -= 8;
          return n;
        };

        var decode = function(c) {
          if (0x41 <= c && c <= 0x5a) {
            return c - 0x41;
          } else if (0x61 <= c && c <= 0x7a) {
            return c - 0x61 + 26;
          } else if (0x30 <= c && c <= 0x39) {
            return c - 0x30 + 52;
          } else if (c == 0x2b) {
            return 62;
          } else if (c == 0x2f) {
            return 63;
          } else {
            throw 'c:' + c;
          }
        };

        return _this;
      };

      //---------------------------------------------------------------------
      // gifImage (B/W)
      //---------------------------------------------------------------------

      var gifImage = function(width, height) {

        var _width = width;
        var _height = height;
        var _data = new Array(width * height);

        var _this = {};

        _this.setPixel = function(x, y, pixel) {
          _data[y * _width + x] = pixel;
        };

        _this.write = function(out) {

          //---------------------------------
          // GIF Signature

          out.writeString('GIF87a');

          //---------------------------------
          // Screen Descriptor

          out.writeShort(_width);
          out.writeShort(_height);

          out.writeByte(0x80); // 2bit
          out.writeByte(0);
          out.writeByte(0);

          //---------------------------------
          // Global Color Map

          // black
          out.writeByte(0x00);
          out.writeByte(0x00);
          out.writeByte(0x00);

          // white
          out.writeByte(0xff);
          out.writeByte(0xff);
          out.writeByte(0xff);

          //---------------------------------
          // Image Descriptor

          out.writeString(',');
          out.writeShort(0);
          out.writeShort(0);
          out.writeShort(_width);
          out.writeShort(_height);
          out.writeByte(0);

          //---------------------------------
          // Local Color Map

          //---------------------------------
          // Raster Data

          var lzwMinCodeSize = 2;
          var raster = getLZWRaster(lzwMinCodeSize);

          out.writeByte(lzwMinCodeSize);

          var offset = 0;

          while (raster.length - offset > 255) {
            out.writeByte(255);
            out.writeBytes(raster, offset, 255);
            offset += 255;
          }

          out.writeByte(raster.length - offset);
          out.writeBytes(raster, offset, raster.length - offset);
          out.writeByte(0x00);

          //---------------------------------
          // GIF Terminator
          out.writeString(';');
        };

        var bitOutputStream = function(out) {

          var _out = out;
          var _bitLength = 0;
          var _bitBuffer = 0;

          var _this = {};

          _this.write = function(data, length) {

            if ( (data >>> length) != 0) {
              throw 'length over';
            }

            while (_bitLength + length >= 8) {
              _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
              length -= (8 - _bitLength);
              data >>>= (8 - _bitLength);
              _bitBuffer = 0;
              _bitLength = 0;
            }

            _bitBuffer = (data << _bitLength) | _bitBuffer;
            _bitLength = _bitLength + length;
          };

          _this.flush = function() {
            if (_bitLength > 0) {
              _out.writeByte(_bitBuffer);
            }
          };

          return _this;
        };

        var getLZWRaster = function(lzwMinCodeSize) {

          var clearCode = 1 << lzwMinCodeSize;
          var endCode = (1 << lzwMinCodeSize) + 1;
          var bitLength = lzwMinCodeSize + 1;

          // Setup LZWTable
          var table = lzwTable();

          for (var i = 0; i < clearCode; i += 1) {
            table.add(String.fromCharCode(i) );
          }
          table.add(String.fromCharCode(clearCode) );
          table.add(String.fromCharCode(endCode) );

          var byteOut = byteArrayOutputStream();
          var bitOut = bitOutputStream(byteOut);

          // clear code
          bitOut.write(clearCode, bitLength);

          var dataIndex = 0;

          var s = String.fromCharCode(_data[dataIndex]);
          dataIndex += 1;

          while (dataIndex < _data.length) {

            var c = String.fromCharCode(_data[dataIndex]);
            dataIndex += 1;

            if (table.contains(s + c) ) {

              s = s + c;

            } else {

              bitOut.write(table.indexOf(s), bitLength);

              if (table.size() < 0xfff) {

                if (table.size() == (1 << bitLength) ) {
                  bitLength += 1;
                }

                table.add(s + c);
              }

              s = c;
            }
          }

          bitOut.write(table.indexOf(s), bitLength);

          // end code
          bitOut.write(endCode, bitLength);

          bitOut.flush();

          return byteOut.toByteArray();
        };

        var lzwTable = function() {

          var _map = {};
          var _size = 0;

          var _this = {};

          _this.add = function(key) {
            if (_this.contains(key) ) {
              throw 'dup key:' + key;
            }
            _map[key] = _size;
            _size += 1;
          };

          _this.size = function() {
            return _size;
          };

          _this.indexOf = function(key) {
            return _map[key];
          };

          _this.contains = function(key) {
            return typeof _map[key] != 'undefined';
          };

          return _this;
        };

        return _this;
      };

      var createDataURL = function(width, height, getPixel) {
        var gif = gifImage(width, height);
        for (var y = 0; y < height; y += 1) {
          for (var x = 0; x < width; x += 1) {
            gif.setPixel(x, y, getPixel(x, y) );
          }
        }

        var b = byteArrayOutputStream();
        gif.write(b);

        var base64 = base64EncodeOutputStream();
        var bytes = b.toByteArray();
        for (var i = 0; i < bytes.length; i += 1) {
          base64.writeByte(bytes[i]);
        }
        base64.flush();

        return 'data:image/gif;base64,' + base64;
      };

      //---------------------------------------------------------------------
      // returns qrcode function.

      return qrcode;
    }();

    // multibyte support
    !function() {

      qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
        // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
        function toUTF8Array(str) {
          var utf8 = [];
          for (var i=0; i < str.length; i++) {
            var charcode = str.charCodeAt(i);
            if (charcode < 0x80) utf8.push(charcode);
            else if (charcode < 0x800) {
              utf8.push(0xc0 | (charcode >> 6),
                  0x80 | (charcode & 0x3f));
            }
            else if (charcode < 0xd800 || charcode >= 0xe000) {
              utf8.push(0xe0 | (charcode >> 12),
                  0x80 | ((charcode>>6) & 0x3f),
                  0x80 | (charcode & 0x3f));
            }
            // surrogate pair
            else {
              i++;
              // UTF-16 encodes 0x10000-0x10FFFF by
              // subtracting 0x10000 and splitting the
              // 20 bits of 0x0-0xFFFFF into two halves
              charcode = 0x10000 + (((charcode & 0x3ff)<<10)
                | (str.charCodeAt(i) & 0x3ff));
              utf8.push(0xf0 | (charcode >>18),
                  0x80 | ((charcode>>12) & 0x3f),
                  0x80 | ((charcode>>6) & 0x3f),
                  0x80 | (charcode & 0x3f));
            }
          }
          return utf8;
        }
        return toUTF8Array(s);
      };

    }();

    (function (factory) {
      if (typeof define === 'function' && define.amd) {
          define([], factory);
      } else if (typeof exports === 'object') {
          module.exports = factory();
      }
    }(function () {
        return qrcode;
    }));


    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState } = React
    const NS = 'desktopRemoteConnection'

    const en = {
      title: 'Remote connection',
      intro: 'Sign in to this desktop from your phone or another computer on the same local network.',
      loading: 'Loading remote connection…',
      loadFailed: 'Could not load remote connection settings.',
      renderFailed: 'The Remote connection panel could not be displayed.',
      retry: 'Retry',
      refreshStatus: 'Refresh status',
      gatewayTitle: 'Desktop LAN gateway',
      gatewayInactive: 'The desktop LAN gateway is not running.',
      gatewayNoLan: 'No private LAN IPv4 address was found. Set config.host explicitly to a reachable local network address in the plugin configuration.',
      gatewayPortInUse: 'The configured gateway port is already in use. Choose another port in the plugin configuration.',
      gatewayInvalidConfig: 'The gateway configuration is invalid. Check config.host and config.port.',
      gatewayListenFailed: 'The gateway could not listen on the configured address. Check the network address and port permissions.',
      gatewaySetupFailed: 'The gateway started, but the built-in Remote Connection service could not use its address.',
      gatewayServerError: 'The gateway stopped unexpectedly.',
      gatewayGeneric: 'The desktop LAN gateway could not start. Check the plugin configuration and logs.',
      gatewayReloadHint: 'After fixing the configuration, disable and re-enable this plugin (or restart DeepSeek Harness), then refresh this status.',
      exposureTitle: 'Non-private address explicitly configured',
      exposureWarning: 'config.host is not a private LAN address. The gateway is reachable beyond the local network; restrict it with a firewall or VPN and use encryption.',
      'unreachable-host': 'The Remote Connection service does not currently advertise a reachable LAN address. Check the gateway error above and retry.',
      'untrusted-host': 'The Host does not trust the LAN address yet. Reload the plugin and try again.',
      addressTitle: 'Access address',
      addressDescription: 'Open this address on another device. It shows the built-in DeepSeek Harness sign-in and pairing page.',
      addressCopyHint: 'The address itself contains no login credentials. Use the copy button above for a reusable login link, or generate a QR code below.',
      linkButton: 'Copy login link',
      linkPreparing: 'Preparing link…',
      linkCopied: 'Login link copied.',
      copyFailed: 'Could not copy the link. Check clipboard permissions and try again.',
      linkUnavailable: 'Login links are not available right now. Use a QR code or request pairing instead.',
      linkWarningTitle: 'Keep this login link private',
      linkWarning: 'The link contains reusable sign-in credentials for this desktop until the app restarts. Send it only to your own devices.',
      httpWarning: 'HTTP sends login credentials without encryption. Use this only on a trusted local network.',
      qrTitle: 'QR code login',
      qrDescription: 'Scan this code with your phone camera to sign in without typing a link.',
      generate: 'Create QR code',
      regenerate: 'New QR code',
      creating: 'Creating QR code…',
      cancelling: 'Cancelling…',
      cancel: 'Cancel',
      qrLabel: 'One-time login QR code',
      qrWarningTitle: 'Keep this code private',
      qrWarning: 'Anyone who scans this code can sign in until it is used or expires.',
      expires: 'Expires in {seconds}s',
      ticketUsed: 'QR code used. Check the other device to confirm sign-in.',
      ticketExpired: 'This QR code expired. Create a new one to sign in.',
      ticketReplaced: 'This QR code was replaced by a newer one.',
      ticketCancelled: 'QR code cancelled.',
      ticketNone: 'The QR code is no longer pending.',
      qrCreateFailed: 'Could not create a QR code. Try again.',
      qrCancelFailed: 'Could not confirm cancellation. The code may still work; try cancelling again.',
      qrStatusFailed: 'Could not confirm this QR code’s status. It may still work; retry or cancel it.',
      pairingTitle: 'Pairing requests',
      pairingDescription: 'On the other device, open the access address and choose “Request pairing”. Compare the code shown there with the code here before approving.',
      pairingPermission: 'Approving gives that browser full access to this desktop, including approving other devices.',
      pairingCode: 'Pairing code',
      pairingSourceIp: 'Source IP',
      pairingUnknownIp: 'Unknown',
      pairingApprove: 'Approve',
      pairingDeny: 'Deny',
      pairingLoading: 'Loading pairing requests…',
      pairingEmpty: 'No pending pairing requests.',
      pairingReadFailed: 'Could not load pairing requests.',
      pairingApproved: 'Request approved. The other device can now sign in.',
      pairingDenied: 'Request denied.',
      pairingUnavailable: 'This request is no longer awaiting approval.',
      pairingDecisionFailed: 'Could not confirm your decision. Refresh the list before trying again.',
      devicesTitle: 'Paired devices',
      devicesDescription: 'Browsers and devices that have signed in to this desktop.',
      devicesLoading: 'Loading paired devices…',
      devicesReadFailed: 'Could not load paired devices.',
      devicesEmpty: 'No paired devices yet.',
      devicesReadOnlyNote: 'This list is read-only from the Desktop window. To sign out another device, open Settings → Remote connection in a recognized signed-in browser such as your paired phone or computer.',
      deviceCurrent: 'This device',
      devicePhone: 'Mobile device',
      deviceDesktop: 'Desktop client',
      deviceBrowser: 'Browser',
      deviceUnknown: 'Unknown device',
      deviceBrowserOn: '{browser} on {platform}',
      deviceKindOn: '{kind} on {platform}',
      deviceOnline: 'Online',
      deviceOffline: 'Offline',
      devicePairing: 'Pairing',
      deviceWaiting: 'Waiting for connection',
      deviceUnknownPresence: 'Connection unknown',
      deviceRecent: 'Last sign-in',
      deviceLogout: 'Sign out',
      deviceSigningOut: 'Signing out…',
      deviceLogoutConfirm: 'Sign out {name}?',
      deviceLogoutImpact: 'That device will need to sign in again to connect.',
      deviceConfirmAction: 'Sign out',
      deviceCancel: 'Cancel',
      logoutCompleted: 'Signed out {name}.',
      logoutPartial: 'Only some sessions on {name} were signed out.',
      logoutFailed: 'Could not sign out all sessions on {name}.',
      logoutUnknown: 'Could not confirm sign-out on {name}.',
      logoutNotFound: '{name} is no longer in the device list.',
      logoutInProgress: 'Sign-out is already in progress on {name}.',
      logoutNoKnownIssuer: 'No associated sign-ins were found for {name}.',
      logoutUnsupported: '{name} does not support remote sign-out.',
      logoutCurrentDevice: 'Use another device to sign out {name}.',
      logoutDeviceRequired: 'This browser must be recognized before it can sign out {name}.',
      footer: 'All sign-in checks, pairing approvals and device credentials are handled by DeepSeek Harness’s built-in Remote Connection service. The LAN gateway runs only while this plugin is enabled.',
    }

    const zh = {
      title: '远程连接',
      intro: '通过同一局域网中的手机或其他电脑登录此桌面端。',
      loading: '正在加载远程连接…',
      loadFailed: '无法加载远程连接设置。',
      renderFailed: '无法显示远程连接面板。',
      retry: '重试',
      refreshStatus: '刷新状态',
      gatewayTitle: '桌面端局域网入口',
      gatewayInactive: '桌面端局域网入口未运行。',
      gatewayNoLan: '未找到可用的私有局域网 IPv4 地址。请在插件配置中把 config.host 显式设置为对端可达的本地网络地址。',
      gatewayPortInUse: '配置的入口端口已被占用。请在插件配置中选择其他端口。',
      gatewayInvalidConfig: '入口配置无效。请检查 config.host 和 config.port。',
      gatewayListenFailed: '入口无法在配置的地址上监听。请检查网络地址和端口权限。',
      gatewaySetupFailed: '入口已启动，但内置远程连接服务无法使用该地址。',
      gatewayServerError: '入口意外停止。',
      gatewayGeneric: '桌面端局域网入口无法启动。请检查插件配置和日志。',
      gatewayReloadHint: '修复配置后，请停用并重新启用此插件（或重启 DeepSeek Harness），然后刷新此状态。',
      exposureTitle: '已显式配置非私有地址',
      exposureWarning: 'config.host 不是私有局域网地址。入口可被本地网络之外的设备访问；请用防火墙或 VPN 限制访问，并使用加密连接。',
      'unreachable-host': '当前远程连接服务没有公布可访问的局域网地址。请检查上方入口错误后重试。',
      'untrusted-host': 'Host 尚未信任此局域网地址。请重新加载插件后再试。',
      addressTitle: '访问地址',
      addressDescription: '在另一台设备上打开此地址，即可看到内置的 DeepSeek Harness 登录与设备配对页面。',
      addressCopyHint: '访问地址本身不包含登录凭据。可用上方的“复制登录链接”获取可重复使用的登录链接，或使用下方的二维码。',
      linkButton: '复制登录链接',
      linkPreparing: '正在准备链接…',
      linkCopied: '已复制登录链接。',
      copyFailed: '无法复制链接。请检查剪贴板权限后重试。',
      linkUnavailable: '当前无法使用登录链接。请改用二维码或配对申请。',
      linkWarningTitle: '请勿公开分享登录链接',
      linkWarning: '此链接包含可重复使用的登录凭据，在应用重启前均可凭链接登录。请仅发送给自己的设备。',
      httpWarning: 'HTTP 会明文传输登录凭据，请仅在可信的局域网中使用。',
      qrTitle: '二维码登录',
      qrDescription: '用手机相机扫描此二维码，无需输入链接即可登录。',
      generate: '生成二维码',
      regenerate: '重新生成',
      creating: '正在生成二维码…',
      cancelling: '正在取消…',
      cancel: '取消',
      qrLabel: '一次性登录二维码',
      qrWarningTitle: '请勿分享登录二维码',
      qrWarning: '二维码被使用或过期前，扫描它的人都可以登录。',
      expires: '{seconds} 秒后过期',
      ticketUsed: '二维码已使用，请在另一台设备上确认登录。',
      ticketExpired: '二维码已过期，请重新生成后再登录。',
      ticketReplaced: '此二维码已被新的二维码替换。',
      ticketCancelled: '已取消二维码。',
      ticketNone: '此二维码已不在待使用状态。',
      qrCreateFailed: '无法生成二维码，请重试。',
      qrCancelFailed: '无法确认是否已取消，此二维码可能仍然有效，请再次取消。',
      qrStatusFailed: '无法确认二维码状态，它可能仍然有效，请重试或取消。',
      pairingTitle: '配对申请',
      pairingDescription: '在另一台设备上打开访问地址并选择“申请配对”，核对两端配对码后再批准。',
      pairingPermission: '批准后，该浏览器将获得此桌面端的完整访问权限，也可以批准其他设备。',
      pairingCode: '配对码',
      pairingSourceIp: '来源 IP',
      pairingUnknownIp: '未知',
      pairingApprove: '批准',
      pairingDeny: '拒绝',
      pairingLoading: '正在加载配对申请…',
      pairingEmpty: '当前没有待审批的配对申请。',
      pairingReadFailed: '无法加载配对申请。',
      pairingApproved: '已批准申请，另一台设备现在可以登录。',
      pairingDenied: '已拒绝申请。',
      pairingUnavailable: '此申请已不在待审批状态。',
      pairingDecisionFailed: '无法确认审批结果，请刷新列表后再试。',
      devicesTitle: '已配对设备',
      devicesDescription: '已登录此桌面端的浏览器和设备。',
      devicesLoading: '正在加载已配对设备…',
      devicesReadFailed: '无法加载已配对设备。',
      devicesEmpty: '暂无已配对设备。',
      devicesReadOnlyNote: '桌面端窗口中的此列表为只读。如需退出其他设备，请在被设备目录识别的已登录浏览器（例如已配对的手机或电脑）中打开“设置 → 远程连接”。',
      deviceCurrent: '当前设备',
      devicePhone: '移动设备',
      deviceDesktop: '桌面客户端',
      deviceBrowser: '浏览器',
      deviceUnknown: '未知设备',
      deviceBrowserOn: '{platform} 上的 {browser}',
      deviceKindOn: '{platform} {kind}',
      deviceOnline: '在线',
      deviceOffline: '离线',
      devicePairing: '配对中',
      deviceWaiting: '等待连接',
      deviceUnknownPresence: '连接状态未知',
      deviceRecent: '最近登录',
      deviceLogout: '退出登录',
      deviceSigningOut: '正在退出…',
      deviceLogoutConfirm: '退出 {name} 的登录？',
      deviceLogoutImpact: '退出成功后，需要重新登录才能在该设备上访问。',
      deviceConfirmAction: '退出登录',
      deviceCancel: '取消',
      logoutCompleted: '已退出 {name}。',
      logoutPartial: '{name} 的部分登录已退出，其他登录未能确认。',
      logoutFailed: '未能完成 {name} 的退出登录。',
      logoutUnknown: '无法确认 {name} 的退出结果。',
      logoutNotFound: '{name} 已不在设备列表中。',
      logoutInProgress: '{name} 正在退出登录。',
      logoutNoKnownIssuer: '未找到 {name} 的相关登录。',
      logoutUnsupported: '{name} 不支持远程退出登录。',
      logoutCurrentDevice: '请在另一台设备上退出 {name} 的登录。',
      logoutDeviceRequired: '识别出当前浏览器后才能退出 {name} 的登录。',
      footer: '所有登录验证、配对审批和设备凭据都由 DeepSeek Harness 内置的远程连接服务处理。局域网入口仅在启用此插件时运行。',
    }

    const CSS = `
.drc-panel{display:flex;flex-direction:column;gap:16px;width:100%;max-width:720px;min-width:0;color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px}
.drc-panel *{box-sizing:border-box}
.drc-header{display:flex;flex-direction:column;gap:4px;min-width:0}
.drc-title{margin:0;font-size:16px;line-height:24px;font-weight:500}
.drc-intro{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}
.drc-card{display:flex;flex-direction:column;gap:12px;padding:16px;min-width:0;border:0.5px solid var(--dsw-alias-settings-card-stroke,var(--dsw-alias-border-l2));border-radius:var(--dsw-radius-xl,12px);background:var(--dsw-alias-settings-card-fill,var(--dsw-alias-bg-layer-2))}
.drc-card-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;min-width:0}
.drc-card-title{margin:0;font-size:14px;line-height:22px;font-weight:500}
.drc-desc{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px;overflow-wrap:anywhere}
.drc-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.drc-btn{appearance:none;border:0.5px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;line-height:20px;padding:4px 10px;min-height:28px;cursor:pointer;white-space:nowrap}
.drc-btn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary)}
.drc-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.drc-btn:disabled{opacity:0.55;cursor:default}
.drc-btn-primary{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-foreground);background:var(--dsw-alias-brand-primary);font-weight:500}
.drc-btn-primary:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 88%,var(--dsw-alias-label-primary))}
.drc-btn-danger{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 14%,var(--dsw-alias-bg-base))}
.drc-link-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0}
.drc-url{display:flex;align-items:center;flex:1 1 240px;min-width:0;height:28px;padding:0 10px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:6px;overflow:hidden}
.drc-url code{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:20px}
.drc-notice{margin:0;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.drc-notice:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.drc-success{padding:8px 10px;border:0.5px solid color-mix(in srgb,var(--dsw-alias-state-success-primary) 35%,transparent);border-left:3px solid var(--dsw-alias-state-success-primary);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,var(--dsw-alias-bg-base));color:var(--dsw-alias-label-primary)}
.drc-error{margin:0;padding:8px 10px;border:0.5px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,transparent);border-left:3px solid var(--dsw-alias-state-error-primary);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-base));color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.drc-caution{display:flex;align-items:flex-start;gap:8px;padding:10px 12px;border:0.5px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 40%,transparent);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 10%,var(--dsw-alias-bg-base))}
.drc-caution-mark{flex:none;width:8px;height:8px;margin-top:6px;border-radius:50%;background:var(--dsw-alias-state-warn-primary)}
.drc-caution-title{margin:0 0 2px;font-weight:500;overflow-wrap:anywhere}
.drc-caution-text{margin:0;overflow-wrap:anywhere}
.drc-qr-wrap{display:flex;justify-content:center}
.drc-qr{display:block;width:240px;max-width:100%;height:auto;aspect-ratio:1/1;border-radius:8px;background:#fff}
.drc-countdown{margin:0;text-align:center;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.drc-request{display:flex;align-items:center;flex-wrap:wrap;gap:12px;min-width:0;padding:12px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:8px}
.drc-request-details{display:flex;flex:1 1 180px;flex-direction:column;gap:4px;min-width:0}
.drc-identity{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0}
.drc-label{color:var(--dsw-alias-label-secondary)}
.drc-code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:16px;line-height:24px;letter-spacing:2px;font-variant-numeric:tabular-nums}
.drc-meta{margin:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;overflow-wrap:anywhere}
.drc-device-list{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}
.drc-device{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;padding:12px 0;border-top:0.5px solid var(--dsw-alias-border-l1)}
.drc-device:first-child{padding-top:0;border-top:0}
.drc-device:last-child{padding-bottom:0}
.drc-device-main{display:flex;flex:1 1 220px;flex-direction:column;gap:2px;min-width:0}
.drc-device-line{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0}
.drc-device-name{font-size:14px;line-height:22px;font-weight:500;overflow-wrap:anywhere}
.drc-pill{display:inline-flex;align-items:center;gap:5px;padding:0 6px;border-radius:5px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;white-space:nowrap}
.drc-pill::before{content:'';flex:none;width:4px;height:4px;border-radius:50%;background:currentColor}
.drc-pill-online{color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 16%,var(--dsw-alias-bg-base))}
.drc-pill-online::before{background:var(--dsw-alias-state-success-primary)}
.drc-pill-pairing{color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 18%,var(--dsw-alias-bg-base))}
.drc-pill-pairing::before{background:var(--dsw-alias-state-warn-primary)}
.drc-confirm{display:flex;flex:1 1 100%;flex-direction:column;gap:8px;padding:10px 12px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base)}
.drc-loading{display:flex;align-items:center;gap:8px;color:var(--dsw-alias-label-secondary)}
.drc-spinner{width:12px;height:12px;border-radius:50%;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);animation:drc-spin .8s linear infinite}
.drc-footer{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
@keyframes drc-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.drc-spinner{animation:none}}
`

    function LoadingLine({ label }) {
      return h('div', { className: 'drc-loading', role: 'status' },
        h('span', { className: 'drc-spinner', 'aria-hidden': 'true' }),
        h('span', null, label))
    }

    function Caution({ title, text }) {
      return h('div', { className: 'drc-caution', role: 'note' },
        h('span', { className: 'drc-caution-mark', 'aria-hidden': 'true' }),
        h('div', null,
          title ? h('p', { className: 'drc-caution-title' }, title) : null,
          h('p', { className: 'drc-caution-text' }, text)))
    }

    async function copyText(text) {
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text)
          return true
        }
      } catch {}
      try {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        area.style.pointerEvents = 'none'
        document.body.appendChild(area)
        area.select()
        const ok = document.execCommand('copy')
        area.remove()
        return ok
      } catch {
        return false
      }
    }

    function gatewayText(t, code) {
      switch (code) {
        case 'no-lan-address': return t('gatewayNoLan')
        case 'port-in-use': return t('gatewayPortInUse')
        case 'invalid-config': return t('gatewayInvalidConfig')
        case 'listen-failed': return t('gatewayListenFailed')
        case 'setup-failed': return t('gatewaySetupFailed')
        case 'server-error': return t('gatewayServerError')
        default: return t('gatewayGeneric')
      }
    }

    function QrGraphic({ value, label }) {
      let model
      try {
        const qr = qrcode(0, 'M')
        qr.addData(value)
        qr.make()
        const count = qr.getModuleCount()
        const margin = 4
        const size = count + margin * 2
        let d = ''
        for (let row = 0; row < count; row += 1) {
          for (let col = 0; col < count; col += 1) {
            if (qr.isDark(row, col)) d += `M${col + margin} ${row + margin}h1v1h-1z`
          }
        }
        model = { d, size }
      } catch {
        return null
      }
      return h('svg', {
        className: 'drc-qr', viewBox: `0 0 ${model.size} ${model.size}`,
        role: 'img', 'aria-label': label, shapeRendering: 'crispEdges',
      },
      h('rect', { width: model.size, height: model.size, fill: '#ffffff' }),
      h('path', { d: model.d, fill: '#000000' }))
    }

    function formatPairingCode(code) {
      const value = String(code ?? '')
      return value.length === 8 ? `${value.slice(0, 4)} ${value.slice(4)}` : value
    }

    function ticketNoticeKey(state) {
      switch (state) {
        case 'used': return 'ticketUsed'
        case 'expired': return 'ticketExpired'
        case 'replaced': return 'ticketReplaced'
        case 'cancelled': return 'ticketCancelled'
        case 'none': return 'ticketNone'
        default: return null
      }
    }

    function AddressCard({ t, rc, status }) {
      const [linkState, setLinkState] = useState('loading')
      const linkRef = useRef(null)
      const [copied, setCopied] = useState(false)
      const [copyError, setCopyError] = useState(false)

      useEffect(() => {
        let cancelled = false
        linkRef.current = null
        setCopied(false)
        setCopyError(false)
        if (status.loginUrlAllowed !== true) {
          setLinkState('unavailable')
          return () => { cancelled = true }
        }
        setLinkState('loading')
        let request
        try { request = rc.loginUrl() } catch { request = Promise.reject(new Error('loginUrl failed')) }
        Promise.resolve(request).then((result) => {
          if (cancelled) return
          if (result && result.ok) {
            linkRef.current = result.value
            setLinkState('ready')
          } else {
            setLinkState('unavailable')
          }
        }).catch(() => { if (!cancelled) setLinkState('unavailable') })
        return () => {
          cancelled = true
          linkRef.current = null
        }
      }, [rc, status.url, status.loginUrlAllowed])

      const copy = useCallback(async () => {
        if (linkState !== 'ready' || linkRef.current === null) return
        const ok = await copyText(linkRef.current)
        if (ok) { setCopied(true); setCopyError(false) } else { setCopied(false); setCopyError(true) }
      }, [linkState])

      const http = status.url.startsWith('http:')
      return h('section', { className: 'drc-card', 'aria-label': t('addressTitle') },
        h('div', { className: 'drc-card-head' }, h('h3', { className: 'drc-card-title' }, t('addressTitle'))),
        h('p', { className: 'drc-desc' }, t('addressDescription')),
        h('div', { className: 'drc-link-row' },
          h('div', { className: 'drc-url' }, h('code', null, status.url)),
          h('button', {
            type: 'button', className: 'drc-btn drc-btn-primary',
            disabled: linkState !== 'ready', onClick: copy,
          }, linkState === 'loading' ? t('linkPreparing') : t('linkButton'))),
        h('p', { className: 'drc-desc' }, t('addressCopyHint')),
        linkState === 'unavailable' ? h('p', { className: 'drc-notice', role: 'status' }, t('linkUnavailable')) : null,
        copied ? h('p', { className: 'drc-notice drc-success', role: 'status' }, t('linkCopied')) : null,
        copyError ? h('p', { className: 'drc-error', role: 'alert' }, t('copyFailed')) : null,
        h(Caution, { title: t('linkWarningTitle'), text: t('linkWarning') }),
        http ? h('p', { className: 'drc-notice' }, t('httpWarning')) : null)
    }

    function QrCard({ t, rc, status }) {
      const [ticket, setTicket] = useState(null)
      const [busy, setBusy] = useState(null)
      const [notice, setNotice] = useState(null)
      const [error, setError] = useState(null)
      const [remaining, setRemaining] = useState(0)
      const deadlineRef = useRef(0)

      useEffect(() => {
        if (ticket === null) return undefined
        const update = () => {
          const seconds = Math.max(0, Math.ceil((deadlineRef.current - performance.now()) / 1000))
          setRemaining(seconds)
          if (seconds <= 0) {
            setTicket(null)
            setNotice('ticketExpired')
            setError(null)
          }
        }
        update()
        const timer = setInterval(update, 1000)
        return () => clearInterval(timer)
      }, [ticket?.id])

      useEffect(() => {
        if (ticket === null) return undefined
        let cancelled = false
        let timer
        const delay = Math.max(250, status.pollIntervalMs || 1000)
        const poll = async () => {
          try {
            const result = await rc.status(ticket.id)
            if (cancelled) return
            if (result && result.ok) {
              const state = result.value.ticket
              if (state !== 'pending') {
                setTicket(null)
                setNotice(ticketNoticeKey(state) || 'ticketNone')
                setError(null)
                return
              }
              setError(null)
            } else {
              setError('qrStatusFailed')
            }
          } catch {
            if (!cancelled) setError('qrStatusFailed')
          }
          if (!cancelled) timer = setTimeout(poll, delay)
        }
        timer = setTimeout(poll, delay)
        return () => { cancelled = true; clearTimeout(timer) }
      }, [ticket?.id, rc, status.pollIntervalMs])

      const create = useCallback(async () => {
        if (busy !== null || status.availability !== 'available') return
        setBusy('creating')
        setTicket(null)
        setNotice(null)
        setError(null)
        try {
          const result = await rc.create()
          if (result && result.ok) {
            deadlineRef.current = performance.now() + result.value.lifetimeMs
            setRemaining(Math.max(0, Math.ceil(result.value.lifetimeMs / 1000)))
            setTicket(result.value)
          } else {
            setError('qrCreateFailed')
          }
        } catch {
          setError('qrCreateFailed')
        } finally {
          setBusy(null)
        }
      }, [busy, rc, status.availability])

      const cancel = useCallback(async () => {
        if (busy !== null || ticket === null) return
        setBusy('cancelling')
        setError(null)
        try {
          const result = await rc.cancel(ticket.id)
          if (result && result.ok) {
            setTicket(null)
            setNotice(ticketNoticeKey(result.value) || 'ticketCancelled')
          } else {
            setError('qrCancelFailed')
          }
        } catch {
          setError('qrCancelFailed')
        } finally {
          setBusy(null)
        }
      }, [busy, ticket, rc])

      const http = status.url.startsWith('http:')
      const showTicket = ticket !== null && busy === null
      const label = busy === 'creating' ? t('creating') : busy === 'cancelling' ? t('cancelling') : ticket === null ? t('generate') : t('regenerate')
      return h('section', { className: 'drc-card', 'aria-label': t('qrTitle') },
        h('div', { className: 'drc-card-head' },
          h('h3', { className: 'drc-card-title' }, t('qrTitle')),
          h('div', { className: 'drc-actions' },
            h('button', {
              type: 'button', className: 'drc-btn drc-btn-primary',
              disabled: busy !== null || status.availability !== 'available', onClick: create,
            }, label),
            ticket !== null ? h('button', {
              type: 'button', className: 'drc-btn', disabled: busy !== null, onClick: cancel,
            }, busy === 'cancelling' ? t('cancelling') : t('cancel')) : null)),
        h('p', { className: 'drc-desc' }, t('qrDescription')),
        busy === 'creating' ? h(LoadingLine, { label: t('creating') }) : null,
        busy === 'cancelling' ? h(LoadingLine, { label: t('cancelling') }) : null,
        showTicket ? h(React.Fragment, null,
          h('div', { className: 'drc-qr-wrap' }, h(QrGraphic, { value: ticket.url, label: t('qrLabel') })),
          h('p', { className: 'drc-countdown', role: 'timer', 'aria-live': 'off' }, t('expires', { seconds: String(remaining) })),
          h(Caution, { title: t('qrWarningTitle'), text: t('qrWarning') }),
          http ? h('p', { className: 'drc-notice' }, t('httpWarning')) : null) : null,
        notice !== null ? h('p', { className: 'drc-notice', role: 'status' }, t(notice)) : null,
        error !== null ? h('p', { className: 'drc-error', role: 'alert' }, t(error)) : null)
    }

    function PairingCard({ t, rc }) {
      const [requests, setRequests] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState(false)
      const [busyId, setBusyId] = useState(null)
      const [notice, setNotice] = useState(null)
      const [refreshKey, setRefreshKey] = useState(0)
      const noticeRef = useRef(null)

      useEffect(() => {
        let cancelled = false
        const controller = new AbortController()
        let timer
        const read = async () => {
          let delay = 2000
          try {
            const result = await rc.pairingRequests(controller.signal)
            if (cancelled) return
            if (result && result.ok) {
              const value = result.value
              setRequests(Array.isArray(value.requests) ? value.requests : [])
              delay = value.pollIntervalMs || 2000
              setError(false)
              setLoading(false)
            } else {
              setError(true)
              setLoading(false)
            }
          } catch {
            if (!cancelled) { setError(true); setLoading(false) }
          }
          if (!cancelled) timer = setTimeout(read, Math.max(500, delay))
        }
        read()
        return () => { cancelled = true; controller.abort(); clearTimeout(timer) }
      }, [rc, refreshKey])

      const reload = useCallback(() => { setLoading(true); setRefreshKey((value) => value + 1) }, [])

      useEffect(() => {
        if (notice !== null) noticeRef.current?.focus({ preventScroll: true })
      }, [notice])

      const decide = useCallback(async (id, decision) => {
        if (busyId !== null) return
        setBusyId(id)
        setNotice(null)
        let result = null
        try {
          const controller = new AbortController()
          result = await rc.decidePairing(id, decision, controller.signal)
        } catch {}
        setBusyId(null)
        if (result && result.ok && (result.value === 'approved' || result.value === 'denied' || result.value === 'unavailable')) {
          setRequests((current) => (current || []).filter((item) => item.id !== id))
          setNotice(result.value === 'approved' ? 'pairingApproved' : result.value === 'denied' ? 'pairingDenied' : 'pairingUnavailable')
          setRefreshKey((value) => value + 1)
        } else {
          setNotice('pairingDecisionFailed')
          setRefreshKey((value) => value + 1)
        }
      }, [busyId, rc])

      const hasRequests = Array.isArray(requests) && requests.length > 0
      return h('section', { className: 'drc-card', 'aria-label': t('pairingTitle') },
        h('div', { className: 'drc-card-head' }, h('h3', { className: 'drc-card-title' }, t('pairingTitle'))),
        h('p', { className: 'drc-desc' }, t('pairingDescription')),
        hasRequests ? h(Caution, { title: null, text: t('pairingPermission') }) : null,
        loading && requests === null ? h(LoadingLine, { label: t('pairingLoading') }) : null,
        error ? h('div', { className: 'drc-actions' },
          h('p', { className: 'drc-error', role: 'alert' }, t('pairingReadFailed')),
          h('button', { type: 'button', className: 'drc-btn', onClick: reload }, t('retry'))) : null,
        requests !== null && requests.length === 0 && !loading ? h('p', { className: 'drc-notice' }, t('pairingEmpty')) : null,
        Array.isArray(requests) ? requests.map((request) => h('div', { className: 'drc-request', key: request.id },
          h('div', { className: 'drc-request-details' },
            h('div', { className: 'drc-identity' },
              h('span', { className: 'drc-label' }, t('pairingCode')),
              h('code', { className: 'drc-code' }, formatPairingCode(request.code))),
            h('p', { className: 'drc-meta' }, `${t('pairingSourceIp')}: ${request.sourceIp || t('pairingUnknownIp')}`)),
          h('div', { className: 'drc-actions' },
            h('button', {
              type: 'button', className: 'drc-btn drc-btn-primary', disabled: busyId !== null,
              onClick: () => { void decide(request.id, 'allow') },
            }, t('pairingApprove')),
            h('button', {
              type: 'button', className: 'drc-btn', disabled: busyId !== null,
              onClick: () => { void decide(request.id, 'deny') },
            }, t('pairingDeny'))))) : null,
        notice !== null ? h('p', {
          className: `drc-notice${notice === 'pairingApproved' || notice === 'pairingDenied' ? ' drc-success' : ''}`,
          role: 'status', ref: noticeRef, tabIndex: -1,
        }, t(notice)) : null)
    }

    const PLATFORMS = new Map([
      ['macos', 'macOS'], ['ios', 'iOS'], ['android', 'Android'],
      ['windows', 'Windows'], ['linux', 'Linux'], ['chromeos', 'Chrome OS'],
    ])

    function deviceIdentity(device, t) {
      const platform = device.platform ? (PLATFORMS.get(device.platform) || device.platform) : null
      const kind = t(device.kind === 'phone' || device.kind === 'browser' || device.kind === 'desktop' ? `device${device.kind[0].toUpperCase()}${device.kind.slice(1)}` : 'deviceUnknown')
      if (device.model) return device.model
      if (device.browser && platform) return t('deviceBrowserOn', { browser: device.browser.name, platform })
      if (device.browser) return device.browser.name
      if (platform) return t('deviceKindOn', { kind, platform })
      return kind
    }

    function presenceOf(states) {
      if (!Array.isArray(states) || states.length === 0) return 'unknownPresence'
      const [admission] = states
      if (states.length === 1 && admission && admission.source === 'dsh/admission') {
        if (admission.status === 'pending') return 'pairing'
        if (admission.status === 'preparing') return 'waitingForConnection'
      }
      if (states.some((state) => state.source === 'dsh/gateway' && state.status === 'live')) return 'live'
      if (states.every((state) => state.source === 'dsh/gateway' && state.status === 'disconnected')) return 'disconnected'
      return 'unknownPresence'
    }

    function logoutOutcomeKey(result) {
      if (!result) return 'logoutUnknown'
      if (!result.ok) {
        if (result.error?.code === 'device-hub/current-device') return 'logoutCurrentDevice'
        if (result.error?.code === 'device-hub/device-required') return 'logoutDeviceRequired'
        return 'logoutUnknown'
      }
      const value = result.value
      if (value.status === 'completed') return 'logoutCompleted'
      if (value.status === 'rejected') {
        switch (value.reason) {
          case 'not-found': return 'logoutNotFound'
          case 'in-progress': return 'logoutInProgress'
          case 'no-known-issuer': return 'logoutNoKnownIssuer'
          case 'unsupported': return 'logoutUnsupported'
          case 'current-device': return 'logoutCurrentDevice'
          case 'device-required': return 'logoutDeviceRequired'
          default: return 'logoutUnknown'
        }
      }
      if (value.status === 'failed') {
        const some = Array.isArray(value.issuers) && value.issuers.some((issuer) => issuer.state === 'revoked' || issuer.state === 'partial')
        return some ? 'logoutPartial' : 'logoutFailed'
      }
      return 'logoutUnknown'
    }

    function DevicesCard({ t, deviceHub }) {
      const [list, setList] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState(false)
      const [pendingId, setPendingId] = useState(null)
      const [confirmId, setConfirmId] = useState(null)
      const [notice, setNotice] = useState(null)
      const [refreshKey, setRefreshKey] = useState(0)

      useEffect(() => {
        let cancelled = false
        const controller = new AbortController()
        let timer
        let delay = 2000
        const read = async () => {
          try {
            const result = await deviceHub.list(controller.signal)
            if (cancelled) return
            if (result && result.ok) {
              setList(result.value)
              delay = result.value.pollIntervalMs || 2000
              setError(false)
              setLoading(false)
            } else {
              setError(true)
              setLoading(false)
            }
          } catch {
            if (!cancelled) { setError(true); setLoading(false) }
          }
          if (!cancelled) timer = setTimeout(read, Math.max(500, delay))
        }
        read()
        return () => { cancelled = true; controller.abort(); clearTimeout(timer) }
      }, [deviceHub, refreshKey])

      const reload = useCallback(() => { setLoading(true); setRefreshKey((value) => value + 1) }, [])

      const logout = useCallback(async (device) => {
        if (pendingId !== null) return
        setConfirmId(null)
        setPendingId(device.id)
        setNotice(null)
        let result = null
        try {
          const controller = new AbortController()
          result = await deviceHub.requestLogout(device.id, controller.signal)
        } catch {}
        setPendingId(null)
        const key = logoutOutcomeKey(result)
        setNotice({ key, name: deviceIdentity(device, t) })
        setRefreshKey((value) => value + 1)
      }, [deviceHub, pendingId, t])

      const currentId = list?.currentDeviceId ?? null
      const devices = useMemo(() => {
        if (!list || !Array.isArray(list.devices)) return []
        return list.devices.slice().sort((a, b) =>
          Number(b.id === currentId) - Number(a.id === currentId)
          || (b.lastLoginAt ?? -Infinity) - (a.lastLoginAt ?? -Infinity))
      }, [list, currentId])

      return h('section', { className: 'drc-card', 'aria-label': t('devicesTitle') },
        h('div', { className: 'drc-card-head' },
          h('h3', { className: 'drc-card-title' }, t('devicesTitle')),
          error ? h('button', { type: 'button', className: 'drc-btn', onClick: reload }, t('retry')) : null),
        h('p', { className: 'drc-desc' }, t('devicesDescription')),
        list !== null && currentId === null && devices.length > 0 ? h('p', { className: 'drc-notice' }, t('devicesReadOnlyNote')) : null,
        loading && list === null ? h(LoadingLine, { label: t('devicesLoading') }) : null,
        error ? h('p', { className: 'drc-error', role: 'alert' }, t('devicesReadFailed')) : null,
        list !== null && devices.length === 0 && !loading ? h('p', { className: 'drc-notice' }, t('devicesEmpty')) : null,
        devices.length > 0 ? h('ul', { className: 'drc-device-list', 'aria-label': t('devicesTitle') },
          devices.map((device) => {
            const name = deviceIdentity(device, t)
            const presence = presenceOf(device.states)
            const presenceKey = presence === 'live' ? 'deviceOnline'
              : presence === 'disconnected' ? 'deviceOffline'
                : presence === 'pairing' ? 'devicePairing'
                  : presence === 'waitingForConnection' ? 'deviceWaiting' : 'deviceUnknownPresence'
            const current = device.id === currentId
            const canLogout = currentId !== null && !current && presence !== 'pairing'
            const pending = pendingId === device.id
            const login = typeof device.lastLoginAt === 'number' && Number.isFinite(device.lastLoginAt)
              ? new Date(device.lastLoginAt) : null
            return h('li', { className: 'drc-device', key: device.id },
              h('div', { className: 'drc-device-main' },
                h('div', { className: 'drc-device-line' },
                  h('span', { className: 'drc-device-name' }, name),
                  h('span', { className: `drc-pill${presence === 'live' ? ' drc-pill-online' : presence === 'pairing' || presence === 'waitingForConnection' ? ' drc-pill-pairing' : ''}` }, t(presenceKey)),
                  current ? h('span', { className: 'drc-pill' }, t('deviceCurrent')) : null),
                login ? h('span', { className: 'drc-meta' }, `${t('deviceRecent')}: ${login.toLocaleString()}`) : null),
              canLogout ? h('button', {
                type: 'button', className: 'drc-btn', disabled: pendingId !== null,
                'aria-label': `${t('deviceLogout')}: ${name}`, 'aria-busy': pending || undefined,
                onClick: () => setConfirmId(device.id),
              }, pending ? t('deviceSigningOut') : t('deviceLogout')) : null,
              confirmId === device.id && canLogout ? h('div', { className: 'drc-confirm', role: 'group', 'aria-label': t('deviceLogoutConfirm', { name }) },
                h('p', { className: 'drc-caution-title' }, t('deviceLogoutConfirm', { name })),
                h('p', { className: 'drc-desc' }, t('deviceLogoutImpact')),
                h('div', { className: 'drc-actions' },
                  h('button', { type: 'button', className: 'drc-btn', onClick: () => setConfirmId(null) }, t('deviceCancel')),
                  h('button', { type: 'button', className: 'drc-btn drc-btn-danger', disabled: pendingId !== null, onClick: () => { void logout(device) } }, t('deviceConfirmAction')))) : null)
          })) : null,
        notice !== null ? h('p', {
          className: `drc-notice${notice.key === 'logoutCompleted' ? ' drc-success' : ''}`,
          role: 'status',
        }, t(notice.key, { name: notice.name })) : null)
    }

    function RemoteConnectionPanel({ t, rc, remote }) {
      const [status, setStatus] = useState(null)
      const [loading, setLoading] = useState(true)
      const [loadError, setLoadError] = useState(false)
      const [gateway, setGateway] = useState(null)
      const [reloadKey, setReloadKey] = useState(0)

      useEffect(() => {
        let cancelled = false
        setLoading(true)
        setLoadError(false)
        setStatus(null)
        Promise.resolve().then(() => rc.status(null)).then((result) => {
          if (cancelled) return
          if (result && result.ok) setStatus(result.value)
          else setLoadError(true)
        }).catch(() => { if (!cancelled) setLoadError(true) }).finally(() => { if (!cancelled) setLoading(false) })

        Promise.resolve().then(() =>
          fetch(new URL('__desktop_remote_connection__/status', document.baseURI), {
            credentials: 'same-origin', cache: 'no-store', redirect: 'error',
          }).then((response) => (response.ok ? response.json() : null))
        ).then((value) => { if (!cancelled) setGateway(value) }).catch(() => { if (!cancelled) setGateway(null) })

        return () => { cancelled = true }
      }, [rc, reloadKey])

      const retry = useCallback(() => setReloadKey((value) => value + 1), [])
      const available = status?.availability === 'available'
      const deviceHub = remote.deviceHub

      return h('div', { className: 'drc-panel' },
        h('style', null, CSS),
        h('div', { className: 'drc-header' },
          h('h2', { className: 'drc-title' }, t('title')),
          h('p', { className: 'drc-intro' }, t('intro'))),

        gateway !== null && !gateway.active ? h('div', { className: 'drc-card', role: 'alert' },
          h('h3', { className: 'drc-card-title' }, t('gatewayTitle')),
          h('p', { className: 'drc-error' }, gatewayText(t, gateway.error?.code)),
          h('p', { className: 'drc-desc' }, t('gatewayReloadHint')),
          h('div', { className: 'drc-actions' },
            h('button', { type: 'button', className: 'drc-btn', onClick: retry }, t('refreshStatus')))) : null,

        gateway !== null && gateway.active && gateway.explicitNonPrivate ? h(Caution, {
          title: t('exposureTitle'), text: t('exposureWarning'),
        }) : null,

        loading && status === null ? h('div', { className: 'drc-card' }, h(LoadingLine, { label: t('loading') })) : null,

        loadError ? h('div', { className: 'drc-card', role: 'alert' },
          h('p', { className: 'drc-error' }, t('loadFailed')),
          h('div', { className: 'drc-actions' },
            h('button', { type: 'button', className: 'drc-btn', onClick: retry }, t('retry')))) : null,

        status !== null && !available ? h(Caution, {
          title: null,
          text: t(status.availability === 'untrusted-host' ? 'untrusted-host' : 'unreachable-host'),
        }) : null,

        status !== null && available ? h(AddressCard, { t, rc, status }) : null,
        status !== null && available ? h(QrCard, { t, rc, status }) : null,
        h(PairingCard, { t, rc }),
        deviceHub ? h(DevicesCard, { t, deviceHub }) : null,
        h('p', { className: 'drc-footer' }, t('footer')))
    }

    class PanelErrorBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
      }
      static getDerivedStateFromError(error) {
        return { error }
      }
      componentDidCatch(error, info) {
        console.error('desktop-remote-connection: panel render failed', error, info)
      }
      render() {
        if (this.state.error === null) return this.props.children
        return h('div', { className: 'drc-panel' },
          h('style', null, CSS),
          h('div', { className: 'drc-card', role: 'alert' },
            h('p', { className: 'drc-error' }, this.props.message)))
      }
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.deviceHub'],
      apply(ctx) {
        if (!('dshDesktop' in globalThis)) return
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'desktop-remote-connection: dictionaries')
        const t = ctx.locale.bind(NS)
        ctx.inject(['remote.remoteConnection'], (scope) => {
          const rc = scope.remote.remoteConnection
          const remote = scope.remote
          scope.slots.inject('settings.section', () => scope.slots.register({
            name: 'settings.section',
            id: 'desktop-remote-connection',
            order: 25,
            label: () => t('title'),
            locale: NS,
          }, function DesktopRemoteConnectionPanel(props) {
            const translate = props.t || t
            return h(PanelErrorBoundary, { message: translate('renderFailed') },
              h(RemoteConnectionPanel, { ...props, t: translate, rc, remote }))
          }))
        })
      },
    }
  },
})
