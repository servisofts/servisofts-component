import React, { Component } from 'react';
import { View, Text, ViewStyle } from 'react-native';
// import { SButtom, typeConfig } from '../SButtom';
import { SInput, TypeInputProps } from '../SInput/index';
import SView, { SViewProps } from '../SView/index';
// import { Col, TypeCol } from '../SView/cols';
import { SButtom, onSubmitProps, typeProps as ButtomType } from '../SButtom/index';
import Submit from './submit'
import Upload from './Upload';
import SText from '../SText';
import STheme from '../STheme';
import SHr from '../SHr';
import { CustomStyles } from '../SInput/styles';


type CustomInputProps = TypeInputProps & { type: "custom", customInputClass: any, }
interface InputsTp {
    [index: string]: TypeInputProps | CustomInputProps
}
export type SFromProps = {
    style?: ViewStyle,
    props?: SViewProps,
    inputProps?: TypeInputProps,
    inputs: InputsTp,
    loading?: boolean,
    onSubmit?: Function,
    onSubmitError?: Function,
    onSubmitName?: String,
    onSubmitProps?: ButtomType,
    error?: String,
} & SViewProps
export default class SForm extends Component<SFromProps> {
    static defaultProps = {
        props: {

        },
    }
    _ref;
    state;
    constructor(props) {
        super(props);
        this.state = {
            files: {},
        };
        this._ref = {};
    }
    verify() {
        var isValid = true;
        Object.keys(this._ref).map((key) => {
            var input: SInput = this._ref[key];
            if (!input) return;
            if (!input.verify()) {
                isValid = false;
            }
        })
        return isValid;
    }
    clear() {
        var isValid = true;
        Object.keys(this._ref).map((key) => {
            var input: SInput = this._ref[key];
            if (!input) return;
            input.setValue("");
        })
        return this;
    }
    setValues(obj) {
        Object.keys(obj).map((key) => {
            var input: SInput = this._ref[key];
            if (!input) return;
            input.setValue(obj[key]);
        })
    }
    getValues() {
        var obj = {};
        Object.keys(this._ref).map((key) => {
            var input: SInput = this._ref[key];
            if (!input) return;
            obj[key] = input.getValue();
        })
        return obj;
    }
    focus(key) {
        if (this._ref[key]) {
            this._ref[key].focus();
        }
    }
    getFiles() {
        if (!this.state.files) this.state.files = {};
        Object.keys(this._ref).map((key) => {
            var input: SInput = this._ref[key];
            if (!input) return null;
            if (input.getType() == "file") {
                this.state.files[key] = input.getValue();
                return;
            }
            if (input.getType() == "image") {
                this.state.files[key] = input.getValue();
                return;
            }
        })
        return this.state.files;
    }

    uploadFiles(url, key) {
        console.log("ENRTO uploadFiles")
        var files = this.getFiles();

        Object.keys(files).map((key2) => {
            if (key) {
                if (key != key2) return;
            }
            var obj = files[key2];
            if (obj) {
                if (typeof obj != "string") {
                    Upload.sendPromise(obj[0], url);
                }
            }

        })
    }
    async uploadFiles2(url) {
        return new Promise(async (resolve, reject) => {
            var files = this.getFiles();
            var arr_ref_keys = Object.keys(this._ref);
            for (let i = 0; i < arr_ref_keys.length; i++) {
                const key = arr_ref_keys[i];
                const input: SInput = this._ref[key];
                if (!input) continue;
                if (input.getType() == "file" || input.getType() == "image" || input.getType() == "files") {
                    var files = input.getValue();
                    if (!files) continue;
                    this.state.files[key] = files;
                    var array = Object.values(files);
                    for (let index = 0; index < array.length; index++) {
                        const obj: any = array[index];
                        if (obj) {
                            if (typeof obj != "string") {
                                console.log(obj);
                                if (obj.file) {
                                    var name = obj?.file?.name;
                                    var resp = await Upload.sendPromise(obj, url + "/" + key + "/" + name);
                                    console.log(resp);
                                }
                            }
                        }

                    }
                }
            }
            resolve("exito")
        })
    }

    uploadFile(file, url) {
        console.log("ENRTO uploadFile")
        if (file) {
            if (typeof file != "string") {
                Upload.sendPromise(file[0], url);
            }
        }
    }
    submitFiles(data, key, url) {
        console.log("ENRTO submitFiles")
        this.getFiles();
        if (!this.state.files[key]) {
            return;
        }
        if (typeof this.state.files[key] === 'string') {
            return;
        }
        console.log(this.state.files[key]);

        Submit.http(data, url, this.state.files[key], (res) => {

        });
    }
    submit() {
        var data = {};
        var isValid = true;

        const invalidKeys = [];
        Object.keys(this._ref).map((key) => {
            var input: SInput = this._ref[key];
            if (!input) return;
            if (!input.verify()) {
                invalidKeys.push(key);
                isValid = false;
            }
            if (input.getType() == "files") {
                var files = input.getValue();
                if (!files) return;
                try {
                    if (typeof files == "string") {
                        files = JSON.parse(files);
                    }
                } catch (e) {
                    return;
                }
                if (!files) return;
                if (files.length > 0) {
                    this.state.files[key] = files;
                    data[key] = files.map((obj: any) => {
                        if (!obj) {
                            return null;
                        }
                        if (typeof obj == "string") {
                            return obj;
                        }
                        if (obj.file) {
                            return obj?.file?.name;
                        } else {
                            return obj.name;
                        }
                    })
                } else {
                    data[key] = [];
                }
                return;
            }
            if (input.getType() == "file") {
                var files = input.getValue();
                if (!files) return;
                if (typeof files == "string") {
                    data[key] = files;
                } else {
                    if (!files) return;
                    if (files.length > 0) {
                        var file = files[0];
                        if (file.file) {
                            this.state.files[key] = file
                            data[key] = file.file.name
                        } else {
                            data[key] = file.name;
                        }

                    }
                }
                return;
            }
            if (input.getType() == "image") {
                var files = input.getValue();
                if (!files) return;
                if (typeof files == "string") {
                    data[key] = files;
                } else {
                    if (!files) return;
                    if (files.length > 0) {
                        var file = files[0];
                        if (file.file) {
                            this.state.files[key] = file
                            data[key] = file.file.name
                        } else {
                            data[key] = file.name;
                        }
                    }
                }
                return;
            }
            data[key] = input.getValue();
        })
        if (isValid) {
            if (this.props.onSubmit) {
                this.props.onSubmit(data, this);
            }
            return data;
        } else {
            if (this.props.onSubmitError) this.props.onSubmitError({ menssage: "Faltan datos en el formulatio", invalidKeys });
            console.log("error");
        }
        return false;
    }
    getButtom() {
        // if (!this.props.onSubmit) return <View />
        if (!this.props.onSubmitName) return <View />
        return <SButtom
            loading={this.props.loading}
            props={{
                type: "danger",
                // col: "xs-12 md-6",
                ...this.props.onSubmitProps,
                // customStyle: "primary",
            }}
            {...this.props.onSubmitProps}
            onPress={() => {
                this.submit()
            }}>
            {this.props.onSubmitName}
        </SButtom>
    }

    getLabel(item) {
        if (!item.label) return null;
        console.log("item.labelStyle", item);
        // @ts-ignore
        const customStyleName = (item.customStyle ?? (this.props?.inputProps?.customStyle ?? "default"))
        var customStyle = CustomStyles(customStyleName);
        return <SText
            {...customStyle?.labelProps}
            style={{
                position: "absolute", ...customStyle["LabelStyle"], ...(item.labelStyle ?? {}),
            }}>{item.label}</SText>
    }


    getInputs() {
        if (!this.props.inputs) {
            return <View />
        }

        var readyFocus = false;
        return Object.keys(this.props.inputs).map((key) => {
            var inputProps = this.props.inputs[key];
            var focus = false;
            if (inputProps.type == "custom") {
                // @ts-ignore
                const CustomInput = inputProps.customInputClass;
                const customStyleName = (inputProps.customStyle ?? (this.props?.inputProps?.customStyle ?? "default"))
                // @ts-ignore
                var customStyle = CustomStyles(customStyleName ?? "default");

                return <SView  {...inputProps} style={[customStyle["View"], inputProps.style]} row >
                    <CustomInput
                        key={"imput_" + key}
                        name={key}
                        placeholder={inputProps.label}
                        {...this.props.inputProps}
                        {...inputProps}
                        defaultValue={inputProps.defaultValue}
                        ref={(ref) => {
                            this._ref[key] = ref
                        }}

                    />
                    {inputProps.label && this.getLabel(inputProps)}
                </SView>
            }
            if (
                inputProps.type != "file"
                && inputProps.type != "image"
                && !readyFocus
            ) {
                focus = true;
                readyFocus = true;
            }
            return <SInput
                key={"imput_" + key}
                // autoFocus={focus}
                name={key}
                placeholder={inputProps.label}
                {...this.props.inputProps}
                {...inputProps}
                defaultValue={inputProps.defaultValue}
                ref={(ref) => {
                    this._ref[key] = ref
                }}

            />
        })
    }

    render_error() {
        if (!this.props.error) return null;
        return <SView col={"xs-12"} center>
            <SHr />
            <SText col={"xs-12"} center color={STheme.color.danger}>{this.props.error}</SText>
        </SView>

    }
    render() {
        return (
            <SView
                col="xs-12"
                {...this.props}
                {...this.props.props}
            >
                {this.getInputs()}
                {this.render_error()}
                <SView col={"xs-12"} style={{
                    height: 14,
                }}></SView>
                <SView col={"xs-12"} center>
                    {this.getButtom()}
                </SView>
            </SView>
        );
    }
}
